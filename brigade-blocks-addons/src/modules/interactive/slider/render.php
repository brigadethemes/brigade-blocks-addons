<?php
/**
 * Slider — server render. The slides are the rendered inner Slide blocks; scrolling,
 * arrows, dots, autoplay and the fade effect come from the shared carousel
 * (assets/js/carousel.js). Without JavaScript the slides still swipe and scroll
 * (slide effect) or show the first slide (fade effect).
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var string    $content    Rendered inner blocks (the slides).
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) ) {
	return;
}

$wpbb_effect   = wpbb_enum( wpbb_attr( $attributes, 'effect', 'slide' ), array( 'slide', 'fade' ) );
$wpbb_controls = wpbb_enum( wpbb_attr( $attributes, 'controls', 'overlay' ), array( 'overlay', 'below' ) );
$wpbb_fade     = 'fade' === $wpbb_effect;

// Fade always shows one slide at a time.
$wpbb_per   = $wpbb_fade ? 1 : max( 1, min( 4, (int) wpbb_attr( $attributes, 'perView', 1 ) ) );
$wpbb_per_t = $wpbb_fade ? 1 : max( 1, min( 3, (int) wpbb_attr( $attributes, 'perViewTablet', 1 ) ) );
$wpbb_per_m = $wpbb_fade ? 1 : max( 1, min( 2, (int) wpbb_attr( $attributes, 'perViewMobile', 1 ) ) );
$wpbb_gap   = max( 0, min( 96, (int) wpbb_attr( $attributes, 'gap', 24 ) ) );
$wpbb_min   = max( 0, min( 1200, (int) wpbb_attr( $attributes, 'minHeight', 420 ) ) );
$wpbb_min_m = max( 0, min( 1200, (int) wpbb_attr( $attributes, 'minHeightMobile', 0 ) ) );

$wpbb_label = trim( (string) wpbb_attr( $attributes, 'label' ) );
if ( '' === $wpbb_label ) {
	$wpbb_label = __( 'Slides', 'brigade-blocks-addons' );
}

$wpbb_extra = array(
	'class' => wpbb_classes( array( 'wpbb-slider', 'is-effect-' . $wpbb_effect, 'is-controls-' . $wpbb_controls, 1 === $wpbb_per ? 'is-single' : '' ) ),
	'style' => wpbb_style(
		array(
			'--wpbb-per-view'           => $wpbb_per,
			'--wpbb-per-view-t'         => $wpbb_per_t,
			'--wpbb-per-view-m'         => $wpbb_per_m,
			'--wpbb-slider-gap'         => $wpbb_gap . 'px',
			'--wpbb-slider-min-height'  => $wpbb_min ? $wpbb_min . 'px' : null,
			'--wpbb-slider-min-height-m' => $wpbb_min_m ? $wpbb_min_m . 'px' : null,
		)
	),
);
if ( $wpbb_fade ) {
	$wpbb_extra['data-effect'] = 'fade';
}
$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, $wpbb_label ) );

printf(
	'<div %1$s><div class="wpbb-slider__track" data-wpbb-track tabindex="0">%2$s</div>%3$s</div>',
	wp_kses_data( get_block_wrapper_attributes( $wpbb_extra ) ),
	wp_kses( $content, wpbb_allowed_html() ),
	wp_kses( wpbb_carousel_controls( $attributes ), wpbb_allowed_html() )
);
