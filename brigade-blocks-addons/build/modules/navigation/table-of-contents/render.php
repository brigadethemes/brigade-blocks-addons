<?php
/**
 * Table of Contents — server render. Headings come from the post's blocks
 * (\WPBB\Modules\Navigation\headings()); in a template the post being viewed is used.
 * Nothing is output when the post has no headings in the chosen levels.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'WPBB\Modules\Navigation\headings' ) ) {
	return;
}

if ( ! empty( $block->context['postId'] ) ) {
	$wpbb_post_id = (int) $block->context['postId'];
} elseif ( is_singular() ) {
	$wpbb_post_id = (int) get_queried_object_id();
} else {
	$wpbb_post_id = (int) get_the_ID();
}

$wpbb_min = max( 1, min( 6, (int) wpbb_attr( $attributes, 'minLevel', 2 ) ) );
$wpbb_max = max( $wpbb_min, min( 6, (int) wpbb_attr( $attributes, 'maxLevel', 3 ) ) );

$wpbb_headings = array_values(
	array_filter(
		\WPBB\Modules\Navigation\headings( $wpbb_post_id ),
		static function ( $heading ) use ( $wpbb_min, $wpbb_max ) {
			return $heading['level'] >= $wpbb_min && $heading['level'] <= $wpbb_max;
		}
	)
);
if ( ! $wpbb_headings ) {
	return;
}

$wpbb_list_tag = 'bullets' === wpbb_attr( $attributes, 'listStyle' ) || 'plain' === wpbb_attr( $attributes, 'listStyle' ) ? 'ul' : 'ol';

/**
 * Nested list markup.
 *
 * @param array[] $items Nested headings.
 * @param string  $tag   ol or ul.
 * @return string
 */
$wpbb_list = static function ( array $items, $tag ) use ( &$wpbb_list ) {
	$html = '<' . $tag . ' class="wpbb-toc__list">';
	foreach ( $items as $item ) {
		$html .= '<li class="wpbb-toc__item"><a class="wpbb-toc__link" href="#' . esc_attr( $item['id'] ) . '">' . esc_html( $item['text'] ) . '</a>'
			. ( $item['children'] ? $wpbb_list( $item['children'], $tag ) : '' )
			. '</li>';
	}
	return $html . '</' . $tag . '>';
};

// The title is edited as rich text: store-safe HTML entities are decoded before escaping.
$wpbb_title       = trim( html_entity_decode( wp_strip_all_tags( (string) wpbb_attr( $attributes, 'title' ) ), ENT_QUOTES, 'UTF-8' ) );
$wpbb_title       = '' !== $wpbb_title ? $wpbb_title : __( 'Contents', 'brigade-blocks-addons' );
$wpbb_show_title  = ! isset( $attributes['showTitle'] ) || ! empty( $attributes['showTitle'] );
$wpbb_collapsible = ! empty( $attributes['collapsible'] );
$wpbb_highlight   = ! isset( $attributes['highlight'] ) || ! empty( $attributes['highlight'] );
$wpbb_items       = $wpbb_list( \WPBB\Modules\Navigation\nest( $wpbb_headings ), $wpbb_list_tag );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class'             => wpbb_classes(
			array(
				'wpbb-toc',
				'is-list-' . wpbb_enum( wpbb_attr( $attributes, 'listStyle' ), array( 'numbered', 'bullets', 'plain' ) ),
				'is-style-' . wpbb_enum( wpbb_attr( $attributes, 'boxStyle' ), array( 'tint', 'card', 'plain' ) ),
			)
		),
		'aria-label'        => $wpbb_title,
		'data-wpbb-toc'     => '',
		'data-wpbb-toc-spy' => $wpbb_highlight ? '1' : '0',
	)
);
?>
<nav <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php if ( $wpbb_collapsible ) : ?>
		<details class="wpbb-toc__details"<?php echo esc_attr( empty( $attributes['startCollapsed'] ) ? ' open' : '' ); ?>>
			<summary class="wpbb-toc__title"><?php echo esc_html( $wpbb_title ); ?></summary>
			<?php echo wp_kses( $wpbb_items, wpbb_allowed_html() ); ?>
		</details>
	<?php else : ?>
		<?php if ( $wpbb_show_title && '' !== trim( $wpbb_title ) ) : ?>
			<p class="wpbb-toc__title"><?php echo esc_html( $wpbb_title ); ?></p>
		<?php endif; ?>
		<?php echo wp_kses( $wpbb_items, wpbb_allowed_html() ); ?>
	<?php endif; ?>
</nav>
