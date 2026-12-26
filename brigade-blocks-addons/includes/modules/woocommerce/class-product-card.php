<?php
/**
 * WooCommerce module — product card. Uses WooCommerce's own price, rating and
 * add-to-cart output, so taxes, currencies, variable products and AJAX add to cart
 * behave exactly as the store is configured.
 *
 * @package WPBB
 */

namespace WPBB\Modules\WooCommerce;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Product card renderer.
 */
class Product_Card {

	/**
	 * Sale badge text: "-25%" for simple products on sale, else "Sale".
	 *
	 * @param \WC_Product $product Product.
	 * @return string
	 */
	private static function badge( \WC_Product $product ) {
		if ( ! $product->is_in_stock() ) {
			return '<span class="wpbb-product__badge is-out">' . esc_html__( 'Sold out', 'brigade-blocks-addons' ) . '</span>';
		}
		if ( ! $product->is_on_sale() ) {
			return '';
		}
		$regular = (float) $product->get_regular_price();
		$sale    = (float) $product->get_sale_price();
		if ( $product->is_type( 'simple' ) && $regular > 0 && $sale > 0 && $sale < $regular ) {
			/* translators: %d: discount percentage */
			$text = sprintf( __( '-%d%%', 'brigade-blocks-addons' ), (int) round( ( 1 - $sale / $regular ) * 100 ) );
		} else {
			$text = __( 'Sale', 'brigade-blocks-addons' );
		}
		return '<span class="wpbb-product__badge">' . esc_html( $text ) . '</span>';
	}

	/**
	 * Add-to-cart button with WooCommerce's classes and data attributes, so its own
	 * add-to-cart script handles AJAX adding, the "View cart" link and cart fragments.
	 *
	 * @param \WC_Product $product Product.
	 * @return string
	 */
	public static function button( \WC_Product $product ) {
		$ajax    = $product->supports( 'ajax_add_to_cart' ) && $product->is_purchasable() && $product->is_in_stock();
		$classes = array(
			'wpbb-product__button',
			'button',
			'product_type_' . $product->get_type(),
			$product->is_purchasable() && $product->is_in_stock() ? 'add_to_cart_button' : '',
			$ajax ? 'ajax_add_to_cart' : '',
		);
		if ( $ajax ) {
			wp_enqueue_script( 'wc-add-to-cart' );
		}
		return sprintf(
			'<a href="%1$s" class="%2$s" data-quantity="1" data-product_id="%3$d" data-product_sku="%4$s" aria-label="%5$s" rel="nofollow"%6$s>%7$s</a>',
			esc_url( $product->add_to_cart_url() ),
			esc_attr( implode( ' ', array_filter( $classes ) ) ),
			(int) $product->get_id(),
			esc_attr( $product->get_sku() ),
			esc_attr( wp_strip_all_tags( $product->add_to_cart_description() ) ),
			$ajax ? ' data-success_message="' . esc_attr( wp_strip_all_tags( $product->add_to_cart_success_message() ) ) . '"' : '',
			esc_html( $product->add_to_cart_text() )
		);
	}

	/**
	 * Render one card.
	 *
	 * @param \WC_Product $product Product.
	 * @param array       $a       Normalized attributes.
	 * @return string
	 */
	public static function render( \WC_Product $product, array $a ) {
		$url   = $product->get_permalink();
		$title = $product->get_name();
		$size  = 'slider' === $a['layout'] ? 'large' : 'woocommerce_thumbnail';

		$media = '';
		if ( $a['showImage'] ) {
			$image  = $product->get_image( $size, array( 'class' => 'wpbb-product__img' ) );
			$second = '';
			if ( $a['hoverImage'] ) {
				$gallery = $product->get_gallery_image_ids();
				if ( $gallery ) {
					$second = wp_get_attachment_image( $gallery[0], $size, false, array( 'class' => 'wpbb-product__img is-hover', 'alt' => '' ) );
				}
			}
			$media = sprintf(
				'<a class="wpbb-product__media%1$s" href="%2$s" tabindex="-1" aria-hidden="true">%3$s%4$s%5$s</a>',
				$second ? ' has-hover-image' : '',
				esc_url( $url ),
				wp_kses( $image, wpbb_allowed_html() ),
				wp_kses( $second, wpbb_allowed_html() ),
				$a['showBadge'] ? self::badge( $product ) : ''
			);
		}

		$category = '';
		if ( $a['showCategory'] ) {
			$terms = get_the_terms( $product->get_id(), 'product_cat' );
			if ( $terms && ! is_wp_error( $terms ) ) {
				$category = '<a class="wpbb-product__category" href="' . esc_url( get_term_link( $terms[0] ) ) . '">' . esc_html( $terms[0]->name ) . '</a>';
			}
		}

		$rating = '';
		if ( $a['showRating'] && wc_review_ratings_enabled() && $product->get_average_rating() > 0 ) {
			$rating = '<div class="wpbb-product__rating">' . wc_get_rating_html( $product->get_average_rating(), $product->get_rating_count() ) . '</div>';
		}

		$price = $a['showPrice'] && $product->get_price_html() ? '<div class="wpbb-product__price">' . $product->get_price_html() . '</div>' : '';

		$excerpt = '';
		if ( $a['showExcerpt'] ) {
			$text = $product->get_short_description() ? $product->get_short_description() : $product->get_description();
			if ( '' !== trim( $text ) ) {
				$excerpt = '<p class="wpbb-product__excerpt">' . esc_html( wp_trim_words( wp_strip_all_tags( $text ), 24 ) ) . '</p>';
			}
		}

		$tag = tag_escape( $a['titleTag'] );

		/**
		 * Extra controls shown on a product card (e.g. Wishlist and Compare buttons from an
		 * add-on), placed over the image corner. Return escaped HTML.
		 *
		 * @param string      $html    HTML (empty by default).
		 * @param WC_Product $product Product.
		 * @param array       $a       Normalized block attributes.
		 */
		$extras = (string) apply_filters( 'wpbb_product_card_extras', '', $product, $a );
		if ( '' !== $extras ) {
			$media .= '<div class="wpbb-product__extras">' . $extras . '</div>';
		}

		return sprintf(
			'<div class="wpbb-product">%1$s<div class="wpbb-product__body">%2$s<%3$s class="wpbb-product__title"><a href="%4$s">%5$s</a></%3$s>%6$s%7$s%8$s%9$s</div></div>',
			wp_kses( $media, wpbb_allowed_html() ),
			wp_kses( $category, wpbb_allowed_html() ),
			$tag,
			esc_url( $url ),
			esc_html( $title ),
			wp_kses( $rating, wpbb_allowed_html() ),
			wp_kses( $price, wpbb_allowed_html() ),
			wp_kses( $excerpt, wpbb_allowed_html() ),
			wp_kses( $a['showButton'] ? '<div class="wpbb-product__actions">' . self::button( $product ) . '</div>' : '', wpbb_allowed_html() )
		);
	}
}
