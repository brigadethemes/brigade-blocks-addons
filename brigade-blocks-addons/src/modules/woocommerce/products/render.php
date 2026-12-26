<?php
/**
 * Products — server render (grid, list, carousel, slider). Loads the shared carousel
 * only for carousel/slider layouts, and WooCommerce's add-to-cart script only when a
 * card has an AJAX add-to-cart button.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

use WPBB\Modules\WooCommerce\Product_Query;
use WPBB\Modules\WooCommerce\Product_Card;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Product_Query::class ) || ! function_exists( 'wc_get_product' ) ) {
	return; // WooCommerce module not loaded.
}

$wpbb_a      = Product_Query::normalize( $attributes );
$wpbb_slides = in_array( $wpbb_a['layout'], array( 'carousel', 'slider' ), true );

// The product being viewed, for related products and upsells.
$wpbb_current = 0;
if ( ! empty( $block->context['postId'] ) && 'product' === get_post_type( (int) $block->context['postId'] ) ) {
	$wpbb_current = (int) $block->context['postId'];
} elseif ( function_exists( 'is_product' ) && is_product() ) {
	$wpbb_current = get_queried_object_id();
}

$wpbb_query    = new WP_Query( Product_Query::args( $wpbb_a, $wpbb_current ) );
$wpbb_products = array_filter( array_map( 'wc_get_product', $wpbb_query->posts ) );
if ( $wpbb_current ) {
	$wpbb_products = array_filter(
		$wpbb_products,
		static function ( $product ) use ( $wpbb_current ) {
			return $product->get_id() !== $wpbb_current;
		}
	);
}

if ( ! $wpbb_products ) {
	// Visitors see nothing; editors previewing the block get a hint.
	if ( defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' ) ) {
		$wpbb_hint = wpbb_attr( $attributes, 'emptyMessage' );
		if ( '' === $wpbb_hint ) {
			$wpbb_hint = in_array( $wpbb_a['source'], array( 'related', 'upsells' ), true )
				? __( 'Related products and upsells appear on single product pages.', 'brigade-blocks-addons' )
				: ( 'cross-sells' === $wpbb_a['source'] ? __( 'Cross-sells appear when the cart contains products that have them.', 'brigade-blocks-addons' ) : __( 'No products found.', 'brigade-blocks-addons' ) );
		}
		printf( '<div %s><p class="wpbb-products__empty">%s</p></div>', wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-products' ) ) ), esc_html( $wpbb_hint ) );
	}
	return;
}

$wpbb_cols   = max( 1, min( 6, (int) wpbb_attr( $attributes, 'columns', 4 ) ) );
$wpbb_cols_t = max( 1, min( 4, (int) wpbb_attr( $attributes, 'columnsTablet', 3 ) ) );
$wpbb_cols_m = max( 1, min( 2, (int) wpbb_attr( $attributes, 'columnsMobile', 2 ) ) );
if ( in_array( $wpbb_a['layout'], array( 'list', 'slider' ), true ) ) {
	$wpbb_cols = $wpbb_cols_t = $wpbb_cols_m = 1; // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
}

$wpbb_extra = array(
	'class' => wpbb_classes(
		array(
			'wpbb-products',
			'is-layout-' . $wpbb_a['layout'],
			'is-style-' . $wpbb_a['cardStyle'],
		)
	),
	'style' => wpbb_style(
		array(
			'--wpbb-cols'          => (string) $wpbb_cols,
			'--wpbb-cols-t'        => (string) $wpbb_cols_t,
			'--wpbb-cols-m'        => (string) $wpbb_cols_m,
			'--wpbb-product-ratio' => 'auto' === $wpbb_a['imageRatio'] ? '' : $wpbb_a['imageRatio'],
		)
	),
);
if ( $wpbb_slides ) {
	$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, __( 'Products', 'brigade-blocks-addons' ) ) );
}

$wpbb_items = '';
foreach ( $wpbb_products as $wpbb_product ) {
	$wpbb_items .= Product_Card::render( $wpbb_product, $wpbb_a );
}

printf(
	'<div %1$s><div class="wpbb-products__items"%2$s>%3$s</div>%4$s</div>',
	wp_kses_data( get_block_wrapper_attributes( $wpbb_extra ) ),
	$wpbb_slides ? ' tabindex="0" data-wpbb-track' : '',
	wp_kses( $wpbb_items, wpbb_allowed_html() ),
	wp_kses( $wpbb_slides ? wpbb_carousel_controls( $attributes ) : '', wpbb_allowed_html() )
);
