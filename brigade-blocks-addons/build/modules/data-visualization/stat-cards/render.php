<?php
/**
 * Statistics Cards — server render. Numbers are in the HTML (view.js only counts
 * them up); trends are spelled out for screen readers; sparklines are decorative.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_items = array_slice( array_values( (array) wpbb_attr( $attributes, 'items', array() ) ), 0, 24 );
if ( ! $wpbb_items ) {
	return;
}

$wpbb_icons  = ! isset( $attributes['showIcons'] ) || ! empty( $attributes['showIcons'] );
$wpbb_sparks = ! isset( $attributes['showSparklines'] ) || ! empty( $attributes['showSparklines'] );

/**
 * Sparkline SVG from "3, 5, 4, 8" (decorative).
 *
 * @param string $csv Values.
 * @return string
 */
$wpbb_sparkline = static function ( $csv ) {
	$values = array_values( array_filter( array_map( 'trim', explode( ',', (string) $csv ) ), 'is_numeric' ) );
	$values = array_map( 'floatval', array_slice( $values, 0, 60 ) );
	if ( count( $values ) < 2 ) {
		return '';
	}
	$min    = min( $values );
	$max    = max( $values );
	$range  = $max - $min ? $max - $min : 1;
	$last   = count( $values ) - 1;
	$points = array();
	foreach ( $values as $i => $v ) {
		$points[] = sprintf( '%.2f,%.2f', $i / $last * 100, 28 - ( $v - $min ) / $range * 26 );
	}
	$line = implode( ' ', $points );
	return sprintf(
		'<svg class="wpbb-stat__spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" focusable="false"><polygon class="wpbb-stat__spark-area" points="0,30 %1$s 100,30" /><polyline class="wpbb-stat__spark-line" points="%1$s" vector-effect="non-scaling-stroke" /></svg>',
		esc_attr( $line )
	);
};

$wpbb_html = '';
foreach ( $wpbb_items as $wpbb_item ) {
	if ( ! is_array( $wpbb_item ) ) {
		continue;
	}
	$wpbb_get = static function ( $key, $fallback = '' ) use ( $wpbb_item ) {
		return isset( $wpbb_item[ $key ] ) && is_scalar( $wpbb_item[ $key ] ) ? (string) $wpbb_item[ $key ] : $fallback;
	};

	$wpbb_raw      = $wpbb_get( 'value', '0' );
	$wpbb_value    = is_numeric( $wpbb_raw ) ? (float) $wpbb_raw : 0.0;
	$wpbb_decimals = is_numeric( $wpbb_raw ) && false !== strpos( $wpbb_raw, '.' ) ? min( 3, strlen( substr( strrchr( $wpbb_raw, '.' ), 1 ) ) ) : 0;
	$wpbb_prefix   = sanitize_text_field( $wpbb_get( 'prefix' ) );
	$wpbb_suffix   = sanitize_text_field( $wpbb_get( 'suffix' ) );
	$wpbb_number   = number_format_i18n( $wpbb_value, $wpbb_decimals );
	$wpbb_label    = sanitize_text_field( $wpbb_get( 'label' ) );
	$wpbb_change   = sanitize_text_field( $wpbb_get( 'change' ) );
	$wpbb_trend    = wpbb_enum( $wpbb_get( 'trend', 'none' ), array( 'none', 'up', 'down' ) );
	$wpbb_good     = wpbb_enum( $wpbb_get( 'goodWhen', 'up' ), array( 'up', 'down' ) );
	$wpbb_tone     = 'none' === $wpbb_trend ? 'neutral' : ( $wpbb_trend === $wpbb_good ? 'good' : 'bad' );

	$wpbb_icon = $wpbb_icons && '' !== $wpbb_get( 'icon' ) ? wpbb_icon( sanitize_key( $wpbb_get( 'icon' ) ), array( 'size' => 20 ) ) : '';

	$wpbb_change_html = '';
	if ( '' !== $wpbb_change ) {
		$wpbb_trend_text  = 'up' === $wpbb_trend ? __( 'Up', 'brigade-blocks-addons' ) : ( 'down' === $wpbb_trend ? __( 'Down', 'brigade-blocks-addons' ) : '' );
		$wpbb_change_html = sprintf(
			'<p class="wpbb-stat__change">%1$s%2$s<span>%3$s</span></p>',
			'none' !== $wpbb_trend ? '<span class="wpbb-stat__arrow" aria-hidden="true">' . wpbb_icon( 'arrow-up-right', array( 'size' => 14 ) ) . '</span>' : '',
			'' !== $wpbb_trend_text ? '<span class="screen-reader-text">' . esc_html( $wpbb_trend_text ) . ' </span>' : '',
			esc_html( $wpbb_change )
		);
	}

	$wpbb_html .= sprintf(
		'<div class="wpbb-stat is-trend-%1$s is-tone-%2$s">'
			. '<div class="wpbb-stat__head">%3$s<p class="wpbb-stat__label">%4$s</p></div>'
			. '<p class="wpbb-stat__value"><span class="screen-reader-text">%5$s</span><span aria-hidden="true">%6$s<span data-count-to="%7$s" data-decimals="%8$d">%9$s</span>%10$s</span></p>'
			. '%11$s%12$s</div>',
		esc_attr( $wpbb_trend ),
		esc_attr( $wpbb_tone ),
		'' !== $wpbb_icon ? '<span class="wpbb-stat__icon" aria-hidden="true">' . $wpbb_icon . '</span>' : '',
		esc_html( $wpbb_label ),
		esc_html( $wpbb_prefix . $wpbb_number . $wpbb_suffix ),
		esc_html( $wpbb_prefix ),
		esc_attr( $wpbb_value ),
		(int) $wpbb_decimals,
		esc_html( $wpbb_number ),
		esc_html( $wpbb_suffix ),
		wp_kses( $wpbb_change_html, wpbb_allowed_html() ),
		wp_kses( $wpbb_sparks ? $wpbb_sparkline( $wpbb_get( 'sparkline' ) ) : '', wpbb_allowed_html() )
	);
}

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes(
		array(
			'class' => wpbb_classes(
				array(
					'wpbb-stats',
					'is-style-' . wpbb_enum( wpbb_attr( $attributes, 'cardStyle' ), array( 'card', 'tint', 'plain' ) ),
					! isset( $attributes['animate'] ) || ! empty( $attributes['animate'] ) ? 'is-animated' : '',
				)
			),
			'style' => wpbb_style(
				array(
					'--wpbb-cols'   => (string) max( 1, min( 6, (int) wpbb_attr( $attributes, 'columns', 4 ) ) ),
					'--wpbb-cols-t' => (string) max( 1, min( 4, (int) wpbb_attr( $attributes, 'columnsTablet', 2 ) ) ),
					'--wpbb-cols-m' => (string) max( 1, min( 2, (int) wpbb_attr( $attributes, 'columnsMobile', 1 ) ) ),
				)
			),
		)
	) ),
	wp_kses( $wpbb_html, wpbb_allowed_html() )
);
