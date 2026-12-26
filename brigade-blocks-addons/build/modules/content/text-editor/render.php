<?php
/**
 * Text Editor — server render. Inner blocks arrive already rendered in $content.
 *
 * @package WPBB
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered inner blocks.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) ) {
	return;
}

$wpbb_columns = max( 1, min( 3, (int) wpbb_attr( $attributes, 'columns', 1 ) ) );
$wpbb_size    = wpbb_enum( wpbb_attr( $attributes, 'size' ), array( 'body', 'lg' ) );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-text-editor',
				'is-size-' . $wpbb_size,
				'has-' . $wpbb_columns . '-columns',
				'has-wpbb-drop-cap' => ! empty( $attributes['dropCap'] ),
			)
		),
	)
);

printf(
	'<div %1$s>%2$s</div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	wp_kses( $content, wpbb_allowed_html() )
);
