<?php
/**
 * Advanced module — live results for the Advanced Search block.
 *
 * GET /wp-json/wpbb/v1/search?s=term&post_type=post,page&tax[category]=news
 *
 * Public and read-only: it returns what the site's own search shows a visitor —
 * published posts of public, searchable post types — so no nonce is needed and it
 * keeps working behind full-page caches. Taxonomy filters are limited to public
 * taxonomies and matched by slug.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Advanced;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Search REST controller.
 */
class Search {

	const NAMESPACE_V1 = 'wpbb/v1';
	const MAX_RESULTS  = 10;

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public static function register() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	/**
	 * Post types a visitor can search.
	 *
	 * @return string[]
	 */
	public static function searchable_types() {
		return array_values( get_post_types( array( 'public' => true, 'exclude_from_search' => false ) ) );
	}

	/**
	 * Register routes.
	 *
	 * @return void
	 */
	public static function routes() {
		register_rest_route(
			self::NAMESPACE_V1,
			'/search',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'search' ),
				'permission_callback' => '__return_true', // Public, read-only; see class docblock.
				'args'                => array(
					's'         => array(
						'type'              => 'string',
						'required'          => true,
						'sanitize_callback' => 'sanitize_text_field',
						'validate_callback' => static function ( $value ) {
							return is_string( $value ) && strlen( $value ) <= 200;
						},
					),
					'post_type' => array(
						'type'    => 'string',
						'default' => '',
					),
					'tax'       => array(
						'type'    => 'object',
						'default' => array(),
					),
					'per_page'  => array(
						'type'    => 'integer',
						'default' => 6,
					),
				),
			)
		);
	}

	/**
	 * Search.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response
	 */
	public static function search( \WP_REST_Request $request ) {
		$term = trim( (string) $request->get_param( 's' ) );
		if ( mb_strlen( $term ) < 2 ) {
			return rest_ensure_response( array( 'results' => array() ) );
		}

		$allowed = self::searchable_types();
		$types   = array_intersect( array_map( 'sanitize_key', explode( ',', (string) $request->get_param( 'post_type' ) ) ), $allowed );
		if ( ! $types ) {
			$types = $allowed;
		}

		$tax_query = array();
		$tax       = $request->get_param( 'tax' );
		if ( is_array( $tax ) ) {
			foreach ( array_slice( $tax, 0, 5, true ) as $taxonomy => $slug ) {
				$taxonomy = sanitize_key( $taxonomy );
				$object   = get_taxonomy( $taxonomy );
				$slug     = is_string( $slug ) ? sanitize_title( $slug ) : '';
				if ( $object && $object->public && '' !== $slug ) {
					$tax_query[] = array(
						'taxonomy' => $taxonomy,
						'field'    => 'slug',
						'terms'    => array( $slug ),
					);
				}
			}
		}

		$args = array(
			's'                   => $term,
			'post_type'           => array_values( $types ),
			'post_status'         => 'publish',
			'has_password'        => false,
			'posts_per_page'      => max( 1, min( self::MAX_RESULTS, (int) $request->get_param( 'per_page' ) ) ),
			'ignore_sticky_posts' => true,
			'no_found_rows'       => false,
		);
		if ( $tax_query ) {
			$args['tax_query'] = array_merge( array( 'relation' => 'AND' ), $tax_query ); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query -- at most five visitor-chosen taxonomy filters.
		}

		/**
		 * Filter the WP_Query args of Advanced Search live results.
		 *
		 * @param array            $args    WP_Query args.
		 * @param \WP_REST_Request $request Request.
		 */
		$query = new \WP_Query( apply_filters( 'wpbb_advanced_search_query_args', $args, $request ) );

		$results = array();
		foreach ( $query->posts as $post ) {
			$type      = get_post_type_object( $post->post_type );
			$results[] = array(
				'id'    => (int) $post->ID,
				'title' => html_entity_decode( wp_strip_all_tags( get_the_title( $post ) ), ENT_QUOTES, get_bloginfo( 'charset' ) ),
				'url'   => get_permalink( $post ),
				'type'  => $type ? $type->labels->singular_name : '',
				'image' => (string) get_the_post_thumbnail_url( $post, 'thumbnail' ),
			);
		}

		return rest_ensure_response(
			array(
				'results' => $results,
				'total'   => (int) $query->found_posts,
			)
		);
	}
}
