<?php
/**
 * Divider — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_line_style = wpbb_enum( wpbb_attr( $attributes, 'lineStyle' ), array( 'solid', 'dashed', 'dotted', 'double' ) );
$wpbb_color      = wpbb_enum( wpbb_attr( $attributes, 'color' ), array( 'border', 'brand', 'ink' ) );
$wpbb_justify    = wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'center', 'left', 'right' ) );
$wpbb_element    = wpbb_enum( wpbb_attr( $attributes, 'element' ), array( 'none', 'text', 'icon' ) );
$wpbb_weight     = max( 1, min( 10, (int) wpbb_attr( $attributes, 'weight', 1 ) ) );
$wpbb_width      = max( 5, min( 100, (int) wpbb_attr( $attributes, 'width', 100 ) ) );

$wpbb_label = '';
if ( 'text' === $wpbb_element && '' !== wpbb_attr( $attributes, 'text' ) ) {
	$wpbb_label = '<span class="wpbb-divider__text">' . esc_html( $attributes['text'] ) . '</span>';
} elseif ( 'icon' === $wpbb_element ) {
	$wpbb_svg = wpbb_icon( wpbb_attr( $attributes, 'icon' ), array( 'size' => 20 ) );
	if ( '' !== $wpbb_svg ) {
		$wpbb_label = '<span class="wpbb-divider__icon">' . $wpbb_svg . '</span>';
	}
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes( array( 'wpbb-divider', 'is-justify-' . $wpbb_justify, 'is-color-' . $wpbb_color, 'is-line-' . $wpbb_line_style ) ),
		'style' => wpbb_style(
			array(
				'--wpbb-divider-style'  => $wpbb_line_style,
				'--wpbb-divider-weight' => $wpbb_weight . 'px',
				'--wpbb-divider-width'  => $wpbb_width . '%',
			)
		),
		'role'  => 'separator',
	)
);

$wpbb_line = '<span class="wpbb-divider__line"></span>';

printf(
	'<div %1$s><div class="wpbb-divider__inner">%2$s</div></div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	wp_kses( $wpbb_line . ( '' !== $wpbb_label ? $wpbb_label . $wpbb_line : '' ), wpbb_allowed_html() )
);
