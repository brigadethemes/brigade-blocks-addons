<?php
/**
 * Shortcode — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_text = isset( $attributes['text'] ) ? trim( (string) $attributes['text'] ) : '';
if ( '' === $wpbb_text ) {
	return;
}

// Same treatment as core/shortcode: run shortcodes, then auto-paragraph the result.
$wpbb_output = wpautop( do_shortcode( $wpbb_text ) );
if ( '' === trim( $wpbb_output ) ) {
	return;
}

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-shortcode' ) ) ),
	wp_kses( $wpbb_output, wpbb_allowed_html() )
);
