<?php
/**
 * Google Maps — server render.
 *
 * With "Load map on click" the page contains no request to Google until the visitor
 * presses the button; view.js then swaps the placeholder for the iframe. Without
 * JavaScript the button is a plain link that opens the map on Google Maps.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_address = trim( sanitize_text_field( wpbb_attr( $attributes, 'address' ) ) );
if ( '' === $wpbb_address ) {
	return;
}

$wpbb_zoom     = max( 1, min( 21, (int) wpbb_attr( $attributes, 'zoom', 14 ) ) );
$wpbb_type     = wpbb_enum( wpbb_attr( $attributes, 'mapType' ), array( 'roadmap', 'satellite' ) );
$wpbb_height   = max( 160, min( 900, (int) wpbb_attr( $attributes, 'height', 420 ) ) );
$wpbb_mobile   = max( 0, min( 900, (int) wpbb_attr( $attributes, 'heightMobile', 0 ) ) );
$wpbb_rounded  = ! isset( $attributes['rounded'] ) || ! empty( $attributes['rounded'] );
$wpbb_on_click = ! empty( $attributes['clickToLoad'] );
$wpbb_title    = wpbb_attr( $attributes, 'title', $wpbb_address );
$wpbb_urls     = wpbb_google_maps_urls( $wpbb_address, $wpbb_zoom, $wpbb_type );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-map',
				'is-rounded'   => $wpbb_rounded,
				'is-grayscale' => ! empty( $attributes['grayscale'] ),
				'has-card'     => ! empty( $attributes['showCard'] ),
			)
		),
		'style' => wpbb_style(
			array(
				'--wpbb-map-height'        => $wpbb_height . 'px',
				'--wpbb-map-height-mobile' => $wpbb_mobile ? $wpbb_mobile . 'px' : '',
			)
		),
	)
);

$wpbb_iframe_attrs = sprintf(
	'title="%1$s" allowfullscreen referrerpolicy="no-referrer-when-downgrade"',
	esc_attr( $wpbb_title )
);

if ( $wpbb_on_click ) {
	$wpbb_frame = sprintf(
		'<div class="wpbb-map__consent">%1$s<p class="wpbb-map__consent-text">%2$s</p><a class="wpbb-map__load" href="%3$s" data-embed="%4$s" data-title="%5$s" target="_blank" rel="noopener">%6$s</a></div>',
		wpbb_icon( 'map-pin', array( 'size' => 28 ) ),
		esc_html__( 'This map is provided by Google. Loading it shares your IP address with Google.', 'brigade-blocks-addons' ),
		esc_url( 'https://www.google.com/maps/search/?api=1&query=' . rawurlencode( $wpbb_address ) ),
		esc_url( $wpbb_urls['embed'] ),
		esc_attr( $wpbb_title ),
		esc_html__( 'Show map', 'brigade-blocks-addons' )
	);
} else {
	$wpbb_frame = sprintf( '<iframe src="%1$s" loading="lazy" %2$s></iframe>', esc_url( $wpbb_urls['embed'] ), $wpbb_iframe_attrs );
}

$wpbb_card = '';
if ( ! empty( $attributes['showCard'] ) ) {
	$wpbb_card_title = wpbb_attr( $attributes, 'cardTitle' );
	$wpbb_card_text  = wp_kses(
		wpbb_attr( $attributes, 'cardText', esc_html( $wpbb_address ) ),
		array(
			'strong' => array(),
			'em'     => array(),
			'br'     => array(),
		)
	);
	$wpbb_card = '<div class="wpbb-map__card"><span class="wpbb-badge is-style-warm" style="--wpbb-badge-size:44px">'
		. wpbb_icon( 'map-pin', array( 'size' => 20 ) ) . '</span><div class="wpbb-map__card-body">'
		. ( '' !== $wpbb_card_title ? '<p class="wpbb-map__card-title">' . esc_html( $wpbb_card_title ) . '</p>' : '' )
		. '<p class="wpbb-map__card-text">' . $wpbb_card_text . '</p>';
	if ( ! isset( $attributes['showDirections'] ) || ! empty( $attributes['showDirections'] ) ) {
		$wpbb_card .= '<a class="wpbb-map__directions" href="' . esc_url( $wpbb_urls['directions'] ) . '" target="_blank" rel="noopener">'
			. esc_html__( 'Get directions', 'brigade-blocks-addons' )
			. wpbb_icon( 'arrow-up-right', array( 'size' => 16 ) )
			. '<span class="wpbb-sr-only">' . esc_html__( '(opens in a new tab)', 'brigade-blocks-addons' ) . '</span></a>';
	}
	$wpbb_card .= '</div></div>';
}

printf(
	'<div %1$s><div class="wpbb-map__frame">%2$s</div>%3$s</div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	wp_kses( $wpbb_frame, wpbb_allowed_html() ),
	wp_kses( $wpbb_card, wpbb_allowed_html() )
);
