<?php
/**
 * Breadcrumbs — server render. The trail comes from
 * \WPBB\Modules\Navigation\trail(); Home is added in front of it. On the front page
 * the trail is just Home, marked as the current page.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'WPBB\Modules\Navigation\trail' ) ) {
	return;
}

$wpbb_post_id = ! empty( $block->context['postId'] ) ? (int) $block->context['postId'] : (int) get_the_ID();
$wpbb_crumbs  = \WPBB\Modules\Navigation\trail( $wpbb_post_id );

if ( ! isset( $attributes['showCurrent'] ) || ! empty( $attributes['showCurrent'] ) ) {
	$wpbb_show_current = true;
} else {
	$wpbb_show_current = false;
	array_pop( $wpbb_crumbs );
}

if ( ! isset( $attributes['showHome'] ) || ! empty( $attributes['showHome'] ) ) {
	array_unshift(
		$wpbb_crumbs,
		array(
			'label' => wpbb_attr( $attributes, 'homeLabel', __( 'Home', 'brigade-blocks-addons' ) ),
			'url'   => home_url( '/' ),
			'home'  => true,
		)
	);
}

if ( ! $wpbb_crumbs ) {
	return;
}

$wpbb_separators = array(
	'chevron' => '›',
	'slash'   => '/',
	'arrow'   => '→',
	'pipe'    => '|',
	'dot'     => '·',
);
$wpbb_sep  = $wpbb_separators[ wpbb_enum( wpbb_attr( $attributes, 'separator' ), array_keys( $wpbb_separators ) ) ];
$wpbb_last = count( $wpbb_crumbs ) - 1;
$wpbb_icon = ! empty( $attributes['homeIcon'] );

$wpbb_items  = '';
$wpbb_schema = array();
foreach ( $wpbb_crumbs as $wpbb_i => $wpbb_crumb ) {
	$wpbb_is_current = $wpbb_i === $wpbb_last && ( '' === $wpbb_crumb['url'] || ( $wpbb_show_current && ! empty( $wpbb_crumb['home'] ) && is_front_page() ) );
	$wpbb_label      = esc_html( wp_strip_all_tags( $wpbb_crumb['label'] ) );
	if ( ! empty( $wpbb_crumb['home'] ) && $wpbb_icon ) {
		$wpbb_label = wpbb_icon( 'home', array( 'size' => 16 ) ) . '<span class="wpbb-sr-only">' . $wpbb_label . '</span>';
	}

	$wpbb_items .= '<li class="wpbb-breadcrumbs__item">'
		. ( $wpbb_is_current
			? '<span class="wpbb-breadcrumbs__current" aria-current="page">' . $wpbb_label . '</span>'
			: '<a class="wpbb-breadcrumbs__link" href="' . esc_url( $wpbb_crumb['url'] ) . '">' . $wpbb_label . '</a>' )
		. ( $wpbb_i < $wpbb_last ? '<span class="wpbb-breadcrumbs__sep" aria-hidden="true">' . esc_html( $wpbb_sep ) . '</span>' : '' )
		. '</li>';

	$wpbb_entry = array(
		'@type'    => 'ListItem',
		'position' => $wpbb_i + 1,
		'name'     => wp_strip_all_tags( $wpbb_crumb['label'] ),
	);
	if ( '' !== $wpbb_crumb['url'] ) {
		$wpbb_entry['item'] = esc_url_raw( $wpbb_crumb['url'] );
	}
	$wpbb_schema[] = $wpbb_entry;
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array( 'class' => wpbb_classes( array( 'wpbb-breadcrumbs', 'is-justify-' . wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'left', 'center', 'right' ) ) ) ) )
);
?>
<nav <?php echo wp_kses_data( $wpbb_wrapper ); ?> aria-label="<?php esc_attr_e( 'Breadcrumb', 'brigade-blocks-addons' ); ?>">
	<ol class="wpbb-breadcrumbs__list"><?php echo wp_kses( $wpbb_items, wpbb_allowed_html() ); ?></ol>
</nav>
<?php
// Structured data, on the front end only, when the trail has a page beyond Home.
if ( ( ! isset( $attributes['schema'] ) || ! empty( $attributes['schema'] ) ) && count( $wpbb_schema ) > 1 && ! wp_is_json_request() ) {
	wp_print_inline_script_tag(
		wp_json_encode(
			array(
				'@context'        => 'https://schema.org',
				'@type'           => 'BreadcrumbList',
				'itemListElement' => $wpbb_schema,
			),
			JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG
		),
		array( 'type' => 'application/ld+json' )
	);
}
