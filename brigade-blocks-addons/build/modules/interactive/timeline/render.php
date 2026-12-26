<?php
/**
 * Timeline — server render. Items render themselves as list items.
 *
 * @package WPBB
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered items.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) ) {
	return;
}

$wpbb_layout = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'alternate', 'left' ) );
$wpbb_marker = wpbb_enum( wpbb_attr( $attributes, 'marker' ), array( 'icon', 'dot', 'number' ) );

printf(
	'<ol %1$s>%2$s</ol>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => wpbb_classes( array( 'wpbb-timeline', 'is-layout-' . $wpbb_layout, 'is-marker-' . $wpbb_marker ) ) ) ) ),
	wp_kses( $content, wpbb_allowed_html() )
);
