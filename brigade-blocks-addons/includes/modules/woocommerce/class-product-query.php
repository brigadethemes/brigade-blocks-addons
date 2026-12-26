<?php
/**
 * WooCommerce module — product query. Normalizes block attributes (strict allow-lists)
 * and builds the WP_Query for the Products block. Respects the catalog visibility
 * WooCommerce stores in the product_visibility taxonomy (hidden products, "hide out of
 * stock items") exactly like WooCommerce's own product shortcodes.
 *
 * @package WPBB
 */

namespace WPBB\Modules\WooCommerce;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Product query.
 */
class Product_Query {

	const MAX_PER_PAGE = 24;

	/**
	 * Attribute defaults (mirrors block.json).
	 *
	 * @return array
	 */
	public static function defaults() {
		return array(
			'source'         => 'latest',
			'categories'     => array(),
			'tags'           => array(),
			'include'        => array(),
			'perPage'        => 8,
			'orderBy'        => 'date',
			'order'          => 'desc',
			'hideOutOfStock' => false,
			'layout'         => 'grid',
			'cardStyle'      => 'card',
			'imageRatio'     => '1/1',
			'titleTag'       => 'h3',
			'showImage'      => true,
			'hoverImage'     => true,
			'showBadge'      => true,
			'showCategory'   => true,
			'showRating'     => true,
			'showPrice'      => true,
			'showButton'     => true,
			'showExcerpt'    => false,
		);
	}

	/**
	 * Validate attributes: anything unexpected falls back to the default.
	 *
	 * @param array $raw Block attributes.
	 * @return array
	 */
	public static function normalize( $raw ) {
		$raw = is_array( $raw ) ? $raw : array();
		$a   = wp_parse_args( array_intersect_key( $raw, self::defaults() ), self::defaults() );

		$a['source']     = wpbb_enum( $a['source'], array( 'latest', 'featured', 'sale', 'best-selling', 'top-rated', 'handpicked', 'related', 'upsells', 'cross-sells' ) );
		$a['categories'] = self::ids( $a['categories'] );
		$a['tags']       = self::ids( $a['tags'] );
		$a['include']    = self::ids( $a['include'] );
		$a['perPage']    = max( 1, min( self::MAX_PER_PAGE, (int) $a['perPage'] ) );
		$a['orderBy']    = wpbb_enum( $a['orderBy'], array( 'date', 'title', 'price', 'popularity', 'rating', 'menu_order', 'rand' ) );
		$a['order']      = wpbb_enum( strtolower( (string) $a['order'] ), array( 'desc', 'asc' ) );
		$a['layout']     = wpbb_enum( $a['layout'], array( 'grid', 'list', 'carousel', 'slider' ) );
		$a['cardStyle']  = wpbb_enum( $a['cardStyle'], array( 'card', 'plain' ) );
		$a['imageRatio'] = wpbb_enum( $a['imageRatio'], array( '1/1', 'auto', '3/4', '4/3' ) );
		$a['titleTag']   = wpbb_enum( $a['titleTag'], array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) );
		foreach ( array( 'hideOutOfStock', 'showImage', 'hoverImage', 'showBadge', 'showCategory', 'showRating', 'showPrice', 'showButton', 'showExcerpt' ) as $flag ) {
			$a[ $flag ] = (bool) $a[ $flag ];
		}
		return $a;
	}

	/**
	 * Positive, unique IDs (at most 100).
	 *
	 * @param mixed $value Value.
	 * @return int[]
	 */
	private static function ids( $value ) {
		$ids = array_filter( array_map( 'absint', (array) $value ) );
		return array_slice( array_values( array_unique( $ids ) ), 0, 100 );
	}

	/**
	 * Product IDs for the sources that WooCommerce computes (related, upsells,
	 * cross-sells, on sale). Null when the source is not ID-based.
	 *
	 * @param array $a       Normalized attributes.
	 * @param int   $current Current product ID (single product pages).
	 * @return int[]|null
	 */
	private static function source_ids( array $a, $current ) {
		switch ( $a['source'] ) {
			case 'sale':
				return array_map( 'absint', wc_get_product_ids_on_sale() );
			case 'related':
				return $current ? array_map( 'absint', wc_get_related_products( $current, $a['perPage'] ) ) : array();
			case 'upsells':
				$product = $current ? wc_get_product( $current ) : null;
				return $product ? array_map( 'absint', $product->get_upsell_ids() ) : array();
			case 'cross-sells':
				return function_exists( 'WC' ) && WC()->cart ? array_map( 'absint', WC()->cart->get_cross_sells() ) : array();
			case 'handpicked':
				return $a['include'];
		}
		return null;
	}

	/**
	 * Build WP_Query args.
	 *
	 * @param array $a       Normalized attributes.
	 * @param int   $current Current product ID, if any.
	 * @return array
	 */
	public static function args( array $a, $current = 0 ) {
		$args = array(
			'post_type'           => 'product',
			'post_status'         => 'publish',
			'has_password'        => false,
			'posts_per_page'      => $a['perPage'],
			'ignore_sticky_posts' => true,
			'no_found_rows'       => true,
			'order'               => strtoupper( $a['order'] ),
		);

		// Sort order.
		switch ( $a['orderBy'] ) {
			case 'price':
				$args['orderby']  = 'meta_value_num';
				$args['meta_key'] = '_price'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sorting by product meta, as WooCommerce catalog ordering does.
				break;
			case 'popularity':
				$args['orderby']  = 'meta_value_num';
				$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sorting by product meta, as WooCommerce catalog ordering does.
				$args['order']    = 'DESC';
				break;
			case 'rating':
				$args['orderby']  = 'meta_value_num';
				$args['meta_key'] = '_wc_average_rating'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sorting by product meta, as WooCommerce catalog ordering does.
				$args['order']    = 'DESC';
				break;
			case 'menu_order':
				$args['orderby'] = 'menu_order title';
				break;
			default:
				$args['orderby'] = $a['orderBy'];
		}

		// Sources that are an ordering.
		if ( 'best-selling' === $a['source'] ) {
			$args['orderby']  = 'meta_value_num';
			$args['meta_key'] = 'total_sales'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sorting by product meta, as WooCommerce catalog ordering does.
			$args['order']    = 'DESC';
		} elseif ( 'top-rated' === $a['source'] ) {
			$args['orderby']  = 'meta_value_num';
			$args['meta_key'] = '_wc_average_rating'; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- sorting by product meta, as WooCommerce catalog ordering does.
			$args['order']    = 'DESC';
		}

		// Sources that are a list of IDs.
		$ids = self::source_ids( $a, $current );
		if ( null !== $ids ) {
			$args['post__in'] = $ids ? $ids : array( 0 ); // No IDs → no results.
			if ( 'handpicked' === $a['source'] ) {
				$args['orderby'] = 'post__in';
			}
		}

		// Catalog visibility, as WooCommerce stores it.
		$tax_query = array( 'relation' => 'AND' );
		$hidden    = array( 'exclude-from-catalog' );
		if ( $a['hideOutOfStock'] || 'yes' === get_option( 'woocommerce_hide_out_of_stock_items' ) ) {
			$hidden[] = 'outofstock';
		}
		$tax_query[] = array(
			'taxonomy' => 'product_visibility',
			'field'    => 'name',
			'terms'    => $hidden,
			'operator' => 'NOT IN',
		);
		if ( 'featured' === $a['source'] ) {
			$tax_query[] = array(
				'taxonomy' => 'product_visibility',
				'field'    => 'name',
				'terms'    => array( 'featured' ),
			);
		}
		if ( $a['categories'] && ! in_array( $a['source'], array( 'handpicked', 'related', 'upsells', 'cross-sells' ), true ) ) {
			$tax_query[] = array(
				'taxonomy' => 'product_cat',
				'field'    => 'term_id',
				'terms'    => $a['categories'],
			);
		}
		if ( $a['tags'] && ! in_array( $a['source'], array( 'handpicked', 'related', 'upsells', 'cross-sells' ), true ) ) {
			$tax_query[] = array(
				'taxonomy' => 'product_tag',
				'field'    => 'term_id',
				'terms'    => $a['tags'],
			);
		}
		$args['tax_query'] = $tax_query; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- catalog visibility and category filters, as in WooCommerce product queries.

		/**
		 * Filter the WP_Query args of a Products block.
		 *
		 * @param array $args WP_Query args.
		 * @param array $a    Normalized block attributes.
		 */
		return apply_filters( 'wpbb_products_query_args', $args, $a );
	}
}
