<?php
/**
 * Mini Cart — server render. The count, total and drawer contents are WooCommerce
 * cart fragments, refreshed by wc-cart-fragments after page load (so full-page caches
 * never show another visitor's cart) and after every AJAX add to cart.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

use function WPBB\Modules\WooCommerce\mini_cart_parts;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'WPBB\Modules\WooCommerce\mini_cart_parts' ) || ! function_exists( 'wc_get_cart_url' ) ) {
	return;
}

wp_enqueue_script( 'wc-cart-fragments' );

$wpbb_drawer = 'link' !== wpbb_attr( $attributes, 'behavior', 'drawer' );
$wpbb_parts  = mini_cart_parts();
$wpbb_label  = wpbb_attr( $attributes, 'label' );
$wpbb_id     = wp_unique_id( 'wpbb-minicart-' );

$wpbb_inner = wpbb_icon( 'cart', array( 'size' => 22 ) );
if ( ! isset( $attributes['showCount'] ) || ! empty( $attributes['showCount'] ) ) {
	$wpbb_inner .= $wpbb_parts['count'];
}
if ( '' !== $wpbb_label ) {
	$wpbb_inner .= '<span class="wpbb-minicart__label">' . esc_html( $wpbb_label ) . '</span>';
}
if ( ! empty( $attributes['showTotal'] ) ) {
	$wpbb_inner .= $wpbb_parts['total'];
}
$wpbb_inner .= '<span class="screen-reader-text">' . esc_html__( 'Cart', 'brigade-blocks-addons' ) . '</span>';

$wpbb_classes = wpbb_classes(
	array(
		'wpbb-minicart',
		! empty( $attributes['hideEmptyCount'] ) ? 'hide-empty-count' : '',
	)
);

if ( ! $wpbb_drawer ) {
	printf(
		'<div %1$s><a class="wpbb-minicart__toggle" href="%2$s">%3$s</a></div>',
		wp_kses_data( get_block_wrapper_attributes( array( 'class' => $wpbb_classes ) ) ),
		esc_url( wc_get_cart_url() ),
		wp_kses( $wpbb_inner, wpbb_allowed_html() )
	);
	return;
}

// Drawer contents: WooCommerce's mini cart template (kept current as a cart fragment).
$wpbb_contents = '';
if ( function_exists( 'WC' ) && WC()->cart && function_exists( 'woocommerce_mini_cart' ) ) {
	ob_start();
	woocommerce_mini_cart();
	$wpbb_contents = ob_get_clean();
}

$wpbb_title = wpbb_attr( $attributes, 'drawerTitle' );
if ( '' === $wpbb_title ) {
	$wpbb_title = __( 'Your cart', 'brigade-blocks-addons' );
}

printf(
	'<div %1$s data-wpbb-minicart%2$s><a class="wpbb-minicart__toggle" href="%3$s" role="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="%4$s">%5$s</a>'
		. '<div class="wpbb-minicart__drawer" id="%4$s" role="dialog" aria-modal="true" aria-labelledby="%4$s-title" hidden>'
		. '<div class="wpbb-minicart__backdrop" data-wpbb-minicart-close></div>'
		. '<div class="wpbb-minicart__panel" tabindex="-1">'
		. '<div class="wpbb-minicart__head"><h2 class="wpbb-minicart__title" id="%4$s-title">%6$s</h2><button type="button" class="wpbb-minicart__close" data-wpbb-minicart-close aria-label="%7$s">%8$s</button></div>'
		. '<div class="widget_shopping_cart_content">%9$s</div>'
		. '</div></div></div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => $wpbb_classes ) ) ),
	! empty( $attributes['openOnAdd'] ) ? ' data-open-on-add' : '',
	esc_url( wc_get_cart_url() ), // Without JavaScript the button is a plain link to the cart.
	esc_attr( $wpbb_id ),
	wp_kses( $wpbb_inner, wpbb_allowed_html() ),
	esc_html( $wpbb_title ),
	esc_attr__( 'Close cart', 'brigade-blocks-addons' ),
	wp_kses( wpbb_icon( 'x', array( 'size' => 20 ) ), wpbb_allowed_html() ),
	wp_kses( $wpbb_contents, wpbb_allowed_html() )
);
