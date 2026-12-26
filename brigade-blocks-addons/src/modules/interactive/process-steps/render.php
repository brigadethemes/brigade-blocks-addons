<?php
/**
 * Process Steps — server render as an ordered list.
 *
 * @package WPBB
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered steps.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) ) {
	return;
}

$wpbb_marker    = wpbb_enum( wpbb_attr( $attributes, 'marker' ), array( 'number', 'icon' ) );
$wpbb_connector = wpbb_enum( wpbb_attr( $attributes, 'connector' ), array( 'dashed', 'solid', 'none' ) );
$wpbb_align     = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'center', 'left' ) );

printf(
	'<ol %1$s>%2$s</ol>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => wpbb_classes( array( 'wpbb-steps', 'is-marker-' . $wpbb_marker, 'is-connector-' . $wpbb_connector, 'has-text-align-' . $wpbb_align ) ) ) ) ),
	wp_kses( $content, wpbb_allowed_html() )
);
