<?php
/**
 * Process Step — server render as a list item.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_title = wp_strip_all_tags( wpbb_attr( $attributes, 'title' ) );
$wpbb_text  = wp_kses_post( wpbb_attr( $attributes, 'text' ) );
if ( '' === $wpbb_title && '' === trim( wp_strip_all_tags( $wpbb_text ) ) ) {
	return;
}

$wpbb_marker = wpbb_enum( isset( $block->context['wpbb/stepsMarker'] ) ? $block->context['wpbb/stepsMarker'] : 'number', array( 'number', 'icon' ) );
$wpbb_icon   = 'icon' === $wpbb_marker ? wpbb_icon( wpbb_attr( $attributes, 'icon' ), array( 'size' => 26 ) ) : '';
?>
<li <?php echo wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-step' ) ) ); ?>>
	<span class="wpbb-step__marker" aria-hidden="true"><?php echo wp_kses( $wpbb_icon, wpbb_allowed_html() ); ?></span>
	<?php if ( '' !== $wpbb_title ) : ?>
		<h3 class="wpbb-step__title"><?php echo esc_html( $wpbb_title ); ?></h3>
	<?php endif; ?>
	<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_text ) ) ) : ?>
		<p class="wpbb-step__text"><?php echo wp_kses( $wpbb_text, wpbb_allowed_html() ); ?></p>
	<?php endif; ?>
</li>
