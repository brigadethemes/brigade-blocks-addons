<?php
/**
 * Progress Chart — server render: SVG rings or half-circle gauges. Each one is an
 * ARIA meter (value, minimum, maximum and a readable text), so screen readers get
 * the numbers; the SVG itself is decorative.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

use WPBB\Modules\DataVisualization\Chart;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Chart::class ) ) {
	return;
}

$wpbb_items = array_slice( array_values( (array) wpbb_attr( $attributes, 'items', array() ) ), 0, 12 );
if ( ! $wpbb_items ) {
	return;
}

$wpbb_semi      = 'semicircle' === wpbb_attr( $attributes, 'shape', 'ring' );
$wpbb_size      = max( 80, min( 400, (int) wpbb_attr( $attributes, 'size', 160 ) ) );
$wpbb_thickness = max( 2, min( 30, (int) wpbb_attr( $attributes, 'thickness', 10 ) ) );
$wpbb_percent   = 'value' !== wpbb_attr( $attributes, 'display', 'percent' );
$wpbb_prefix    = sanitize_text_field( wpbb_attr( $attributes, 'valuePrefix' ) );
$wpbb_suffix    = sanitize_text_field( wpbb_attr( $attributes, 'valueSuffix' ) );
$wpbb_caps      = ! isset( $attributes['roundCaps'] ) || ! empty( $attributes['roundCaps'] );

// Geometry: a circle (or top half) of radius 45 in a 100-wide box; pathLength 100.
$wpbb_r     = 50 - $wpbb_thickness / 2;
$wpbb_shape = $wpbb_semi
	? sprintf( '<path d="M%1$s 50 A%2$s %2$s 0 0 1 %3$s 50" pathLength="100" %%s />', esc_attr( 50 - $wpbb_r ), esc_attr( $wpbb_r ), esc_attr( 50 + $wpbb_r ) )
	: sprintf( '<circle cx="50" cy="50" r="%s" pathLength="100" transform="rotate(-90 50 50)" %%s />', esc_attr( $wpbb_r ) );

$wpbb_html = '';
foreach ( $wpbb_items as $wpbb_i => $wpbb_item ) {
	if ( ! is_array( $wpbb_item ) ) {
		continue;
	}
	$wpbb_value = isset( $wpbb_item['value'] ) && is_numeric( $wpbb_item['value'] ) ? (float) $wpbb_item['value'] : 0.0;
	$wpbb_max   = isset( $wpbb_item['max'] ) && is_numeric( $wpbb_item['max'] ) && (float) $wpbb_item['max'] > 0 ? (float) $wpbb_item['max'] : 100.0;
	$wpbb_share = max( 0, min( 100, $wpbb_value / $wpbb_max * 100 ) );
	$wpbb_label = isset( $wpbb_item['label'] ) ? sanitize_text_field( $wpbb_item['label'] ) : '';
	$wpbb_color = Chart::color( $wpbb_i, isset( $wpbb_item['color'] ) ? (string) sanitize_hex_color( $wpbb_item['color'] ) : '' );

	$wpbb_decimals = floor( $wpbb_value ) === $wpbb_value ? 0 : 1;
	if ( $wpbb_percent ) {
		$wpbb_number = round( $wpbb_share, $wpbb_share < 10 && floor( $wpbb_share ) !== $wpbb_share ? 1 : 0 );
		$wpbb_dec    = floor( $wpbb_number ) === $wpbb_number ? 0 : 1;
		$wpbb_text   = number_format_i18n( $wpbb_number, $wpbb_dec ) . '%';
		$wpbb_count  = sprintf( '<span data-count-to="%1$s" data-decimals="%2$d">%3$s</span>%%', esc_attr( $wpbb_number ), $wpbb_dec, esc_html( number_format_i18n( $wpbb_number, $wpbb_dec ) ) );
	} else {
		$wpbb_text  = $wpbb_prefix . number_format_i18n( $wpbb_value, $wpbb_decimals ) . $wpbb_suffix;
		$wpbb_count = esc_html( $wpbb_prefix ) . sprintf( '<span data-count-to="%1$s" data-decimals="%2$d">%3$s</span>', esc_attr( $wpbb_value ), $wpbb_decimals, esc_html( number_format_i18n( $wpbb_value, $wpbb_decimals ) ) ) . esc_html( $wpbb_suffix );
	}

	$wpbb_html .= sprintf(
		'<div class="wpbb-progress-chart__item" role="meter" aria-valuemin="0" aria-valuemax="%1$s" aria-valuenow="%2$s" aria-valuetext="%3$s" aria-label="%4$s" style="--wpbb-c:%5$s;--wpbb-share:%6$s">'
			. '<div class="wpbb-progress-chart__dial"><svg viewBox="0 0 100 %7$s" aria-hidden="true" focusable="false">%8$s%9$s</svg><span class="wpbb-progress-chart__value" aria-hidden="true">%10$s</span></div>'
			. '%11$s</div>',
		esc_attr( $wpbb_max ),
		esc_attr( max( 0, min( $wpbb_max, $wpbb_value ) ) ),
		esc_attr( $wpbb_text ),
		esc_attr( '' !== $wpbb_label ? $wpbb_label : $wpbb_text ),
		esc_attr( $wpbb_color ),
		esc_attr( round( $wpbb_share, 3 ) ),
		$wpbb_semi ? '55' : '100',
		wp_kses( sprintf( $wpbb_shape, 'class="wpbb-progress-chart__track"' ), wpbb_allowed_html() ),
		wp_kses( sprintf( $wpbb_shape, 'class="wpbb-progress-chart__bar"' ), wpbb_allowed_html() ),
		wp_kses( $wpbb_count, wpbb_allowed_html() ),
		'' !== $wpbb_label ? '<p class="wpbb-progress-chart__label" aria-hidden="true">' . esc_html( $wpbb_label ) . '</p>' : ''
	);
}

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes(
		array(
			'class' => wpbb_classes(
				array(
					'wpbb-progress-chart',
					'is-shape-' . ( $wpbb_semi ? 'semicircle' : 'ring' ),
					$wpbb_caps ? 'has-round-caps' : '',
					! empty( $attributes['animate'] ) || ! isset( $attributes['animate'] ) ? 'is-animated' : '',
				)
			),
			'style' => wpbb_style(
				array(
					'--wpbb-dial-size'  => $wpbb_size . 'px',
					'--wpbb-dial-width' => (string) $wpbb_thickness,
				)
			),
		)
	) ),
	wp_kses( $wpbb_html, wpbb_allowed_html() )
);
