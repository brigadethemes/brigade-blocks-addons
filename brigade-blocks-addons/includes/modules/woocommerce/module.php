<?php
/**
 * WooCommerce module bootstrap. Only loaded when WooCommerce is active (see the
 * module's `requires` in Modules::all()).
 *
 * - Products, Product Categories, Product Search, Add to Cart, Mini Cart, Store Page.
 * - Mini Cart counts/totals stay current through WooCommerce cart fragments.
 * - A page using the Store Page block is treated by WooCommerce as its cart, checkout
 *   or account page, so WooCommerce loads its own scripts there.
 *
 * @package WPBB
 */

namespace WPBB\Modules\WooCommerce;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-product-query.php';
require_once __DIR__ . '/class-product-card.php';

/**
 * Mini Cart count and subtotal markup (also used as cart fragments).
 *
 * @return array{count: string, total: string}
 */
function mini_cart_parts() {
	$cart  = function_exists( 'WC' ) ? WC()->cart : null;
	$count = $cart ? (int) $cart->get_cart_contents_count() : 0;
	return array(
		'count' => '<span class="wpbb-minicart__count" data-count="' . $count . '">' . esc_html( number_format_i18n( $count ) ) . '</span>',
		'total' => '<span class="wpbb-minicart__total">' . ( $cart ? wp_kses_post( $cart->get_cart_subtotal() ) : '' ) . '</span>',
	);
}

add_filter(
	'woocommerce_add_to_cart_fragments',
	static function ( $fragments ) {
		$parts                                   = mini_cart_parts();
		$fragments['span.wpbb-minicart__count'] = $parts['count'];
		$fragments['span.wpbb-minicart__total'] = $parts['total'];
		return $fragments;
	}
);

/**
 * Which WooCommerce page (cart, checkout, account) the current singular post shows
 * through a Store Page block, if any.
 *
 * @return string '' | cart | checkout | account
 */
function current_store_page() {
	static $type = null;
	if ( null !== $type ) {
		return $type;
	}
	$type = '';
	if ( ! did_action( 'wp' ) || ! is_singular() ) {
		$type = null; // Not known yet; ask again later.
		return '';
	}
	$post = get_post();
	if ( ! $post || ! has_block( 'wpbb/store-page', $post ) ) {
		return $type;
	}
	$find = static function ( $blocks ) use ( &$find ) {
		foreach ( $blocks as $block ) {
			if ( 'wpbb/store-page' === $block['blockName'] ) {
				$page = isset( $block['attrs']['page'] ) ? $block['attrs']['page'] : 'cart';
				return in_array( $page, array( 'cart', 'checkout', 'account' ), true ) ? $page : 'cart';
			}
			if ( ! empty( $block['innerBlocks'] ) ) {
				$found = $find( $block['innerBlocks'] );
				if ( $found ) {
					return $found;
				}
			}
		}
		return '';
	};
	$type = $find( parse_blocks( $post->post_content ) );
	return $type;
}

add_filter(
	'woocommerce_is_cart',
	static function ( $is ) {
		return $is || 'cart' === current_store_page();
	}
);
add_filter(
	'woocommerce_is_checkout',
	static function ( $is ) {
		return $is || 'checkout' === current_store_page();
	}
);
add_filter(
	'woocommerce_is_account_page',
	static function ( $is ) {
		return $is || 'account' === current_store_page();
	}
);

/**
 * Editor data: the pages WooCommerce uses for cart, checkout and account (so the
 * Store Page block can warn when it sits on a different page), and whether reviews
 * are enabled.
 */
add_action(
	'enqueue_block_editor_assets',
	static function () {
		$data = array(
			'pages'   => array(
				'cart'     => (int) wc_get_page_id( 'cart' ),
				'checkout' => (int) wc_get_page_id( 'checkout' ),
				'account'  => (int) wc_get_page_id( 'myaccount' ),
			),
			'storeApi' => esc_url_raw( rest_url( 'wc/store/v1/products' ) ),
		);
		wp_register_script( 'wpbb-woo-editor-data', false, array(), WPBB_VERSION, false );
		wp_enqueue_script( 'wpbb-woo-editor-data' );
		wp_add_inline_script( 'wpbb-woo-editor-data', 'window.wpbbWoo = ' . wp_json_encode( $data ) . ';' );
	}
);
