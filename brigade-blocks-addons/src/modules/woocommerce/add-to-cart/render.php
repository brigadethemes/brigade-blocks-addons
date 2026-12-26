<?php
/**
 * Add to Cart — server render.
 *
 * Simple products: a real form (quantity + button) that posts to the product, so it
 * works without JavaScript; with JavaScript, WooCommerce's own add-to-cart script adds
 * it over AJAX (view.js keeps the button's data-quantity in step with the field).
 * Variable, grouped and external products link to their product page, like the shop.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

use WPBB\Modules\WooCommerce\Product_Card;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Product_Card::class ) || ! function_exists( 'wc_get_product' ) ) {
	return;
}

// Picked product, else the product in context (single product template, query loop).
$wpbb_id = (int) wpbb_attr( $attributes, 'productId', 0 );
if ( ! $wpbb_id && ! empty( $block->context['postId'] ) && 'product' === get_post_type( (int) $block->context['postId'] ) ) {
	$wpbb_id = (int) $block->context['postId'];
}
if ( ! $wpbb_id && function_exists( 'is_product' ) && is_product() ) {
	$wpbb_id = get_queried_object_id();
}
$wpbb_product = $wpbb_id ? wc_get_product( $wpbb_id ) : null;

if ( ! $wpbb_product || ( 'publish' !== $wpbb_product->get_status() && ! current_user_can( 'edit_post', $wpbb_id ) ) ) {
	if ( defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' ) ) {
		printf( '<div %s><p class="wpbb-products__empty">%s</p></div>', wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-add-to-cart' ) ) ), esc_html__( 'Choose a product, or place this block in the single product template.', 'brigade-blocks-addons' ) );
	}
	return;
}

$wpbb_text  = wpbb_attr( $attributes, 'buttonText' );
$wpbb_price = ! empty( $attributes['showPrice'] ) && $wpbb_product->get_price_html()
	? '<div class="wpbb-add-to-cart__price">' . $wpbb_product->get_price_html() . '</div>'
	: '';

$wpbb_simple = $wpbb_product->is_type( 'simple' ) && $wpbb_product->is_purchasable() && $wpbb_product->is_in_stock();

if ( $wpbb_simple ) {
	wp_enqueue_script( 'wc-add-to-cart' );
	$wpbb_quantity = '';
	$wpbb_sold_one = $wpbb_product->is_sold_individually();
	if ( ( ! isset( $attributes['showQuantity'] ) || ! empty( $attributes['showQuantity'] ) ) && ! $wpbb_sold_one ) {
		$wpbb_quantity = woocommerce_quantity_input(
			array(
				'min_value'   => $wpbb_product->get_min_purchase_quantity(),
				'max_value'   => $wpbb_product->get_max_purchase_quantity(),
				'input_value' => $wpbb_product->get_min_purchase_quantity(),
			),
			$wpbb_product,
			false
		);
	}
	$wpbb_control = sprintf(
		'<form class="wpbb-add-to-cart__form" method="post" action="%1$s" enctype="multipart/form-data">%2$s<button type="submit" name="add-to-cart" value="%3$d" class="wpbb-add-to-cart__button button add_to_cart_button ajax_add_to_cart product_type_simple" data-product_id="%3$d" data-product_sku="%4$s" data-quantity="%5$d" data-success_message="%6$s" aria-label="%7$s">%8$s</button></form>',
		esc_url( $wpbb_product->get_permalink() ),
		wp_kses( $wpbb_quantity, wpbb_allowed_html() ),
		(int) $wpbb_product->get_id(),
		esc_attr( $wpbb_product->get_sku() ),
		(int) $wpbb_product->get_min_purchase_quantity(),
		esc_attr( wp_strip_all_tags( $wpbb_product->add_to_cart_success_message() ) ),
		esc_attr( wp_strip_all_tags( $wpbb_product->add_to_cart_description() ) ),
		esc_html( '' !== $wpbb_text ? $wpbb_text : $wpbb_product->single_add_to_cart_text() )
	);
} else {
	$wpbb_control = str_replace( 'wpbb-product__button', 'wpbb-add-to-cart__button', Product_Card::button( $wpbb_product ) );
}

printf(
	'<div %1$s>%2$s%3$s</div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => wpbb_classes( array( 'wpbb-add-to-cart', ! empty( $attributes['fullWidth'] ) ? 'is-full-width' : '' ) ) ) ) ),
	wp_kses( $wpbb_price, wpbb_allowed_html() ),
	wp_kses( $wpbb_control, wpbb_allowed_html() )
);
