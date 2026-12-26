<?php
/**
 * Spacer — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_desktop = max( 0, min( 400, (int) wpbb_attr( $attributes, 'height', 48 ) ) );
$wpbb_tablet  = max( 0, min( 400, (int) wpbb_attr( $attributes, 'heightTablet', 0 ) ) );
$wpbb_mobile  = max( 0, min( 400, (int) wpbb_attr( $attributes, 'heightMobile', 0 ) ) );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class'       => 'wpbb-spacer',
		'aria-hidden' => 'true',
		'style'       => wpbb_style(
			array(
				'--wpbb-spacer'        => $wpbb_desktop . 'px',
				'--wpbb-spacer-tablet' => $wpbb_tablet ? $wpbb_tablet . 'px' : '',
				'--wpbb-spacer-mobile' => $wpbb_mobile ? $wpbb_mobile . 'px' : '',
			)
		),
	)
);

printf( '<div %s></div>', wp_kses_data( $wpbb_wrapper ) );
