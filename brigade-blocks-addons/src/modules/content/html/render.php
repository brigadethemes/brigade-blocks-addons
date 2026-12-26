<?php
/**
 * HTML — server render.
 *
 * The markup is output as stored, like core/html. It is stored in the block's attributes,
 * which WordPress passes through wp_kses on save for users without `unfiltered_html`.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_html = isset( $attributes['content'] ) ? (string) $attributes['content'] : '';
if ( '' === trim( $wpbb_html ) ) {
	return;
}

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-html' ) ) ),
	wp_kses( $wpbb_html, wpbb_allowed_html() )
);
