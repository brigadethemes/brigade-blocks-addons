<?php
/**
 * Store Page — server render: WooCommerce's classic cart, checkout or My Account
 * shortcode. The module bootstrap makes WooCommerce treat a page holding this block
 * as its cart/checkout/account page, so its scripts and redirects apply.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'WC' ) ) {
	return;
}

$wpbb_page = wpbb_enum( wpbb_attr( $attributes, 'page' ), array( 'cart', 'checkout', 'account' ) );

// The editor preview has no visitor session: show a placeholder instead.
if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
	return;
}

$wpbb_shortcodes = array(
	'cart'     => '[woocommerce_cart]',
	'checkout' => '[woocommerce_checkout]',
	'account'  => '[woocommerce_my_account]',
);

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-store-page is-page-' . $wpbb_page . ' woocommerce' ) ) ),
	wp_kses( do_shortcode( $wpbb_shortcodes[ $wpbb_page ] ), wpbb_allowed_html() )
);
