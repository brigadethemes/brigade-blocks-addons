<?php
/**
 * Slide — server render of one slide. Its background image, colour and overlay come
 * from the style engine (Styles tab); the Slider adds the slide labels for screen
 * readers ("2 / 5") when the carousel script runs.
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

$wpbb_valign = wpbb_enum( wpbb_attr( $attributes, 'verticalAlign', 'center' ), array( 'center', 'top', 'bottom' ) );

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-slide is-valign-' . $wpbb_valign ) ) ),
	wp_kses( $content, wpbb_allowed_html() )
);
