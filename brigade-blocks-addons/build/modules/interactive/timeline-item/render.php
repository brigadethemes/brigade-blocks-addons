<?php
/**
 * Timeline Item — server render as a list item.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var string    $content    Rendered inner blocks.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_date  = wp_strip_all_tags( wpbb_attr( $attributes, 'date' ) );
$wpbb_title = wp_kses(
	wpbb_attr( $attributes, 'title' ),
	array(
		'strong' => array(),
		'em'     => array(),
	)
);
if ( '' === $wpbb_date && '' === trim( wp_strip_all_tags( $wpbb_title ) ) && '' === trim( $content ) ) {
	return;
}

$wpbb_marker = wpbb_enum( isset( $block->context['wpbb/timelineMarker'] ) ? $block->context['wpbb/timelineMarker'] : 'icon', array( 'icon', 'dot', 'number' ) );
$wpbb_icon   = 'icon' === $wpbb_marker ? wpbb_icon( wpbb_attr( $attributes, 'icon' ), array( 'size' => 20 ) ) : '';
?>
<li <?php echo wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-timeline__item' ) ) ); ?>>
	<span class="wpbb-timeline__marker" aria-hidden="true"><?php echo wp_kses( $wpbb_icon, wpbb_allowed_html() ); ?></span>
	<div class="wpbb-timeline__card">
		<?php if ( '' !== $wpbb_date ) : ?>
			<span class="wpbb-timeline__date"><?php echo esc_html( $wpbb_date ); ?></span>
		<?php endif; ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_title ) ) ) : ?>
			<h3 class="wpbb-timeline__title"><?php echo wp_kses( $wpbb_title, wpbb_allowed_html() ); ?></h3>
		<?php endif; ?>
		<?php if ( '' !== trim( $content ) ) : ?>
			<div class="wpbb-timeline__content"><?php echo wp_kses( $content, wpbb_allowed_html() ); ?></div>
		<?php endif; ?>
	</div>
</li>
