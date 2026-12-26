<?php
/**
 * Posts module — REST endpoint for AJAX Load More and AJAX Filter.
 *
 * GET /wp-json/wpbb/v1/posts?attrs={json}&page=2&term=5&post=123
 *
 * Public and read-only: it returns exactly what the block would render for a visitor.
 * The client's attributes are untrusted and pass through Query::normalize(), so only
 * published posts of public post types can be listed. No nonce is required, which keeps
 * the endpoint working behind full-page caches.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Posts;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * REST controller.
 */
class Rest {

	const NAMESPACE_V1 = 'wpbb/v1';

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public static function register() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	/**
	 * Register routes.
	 *
	 * @return void
	 */
	public static function routes() {
		register_rest_route(
			self::NAMESPACE_V1,
			'/posts',
			array(
				'methods'             => \WP_REST_Server::READABLE,
				'callback'            => array( __CLASS__, 'get_posts' ),
				'permission_callback' => '__return_true', // Public, read-only; see class docblock.
				'args'                => array(
					'attrs' => array(
						'type'              => 'string',
						'required'          => true,
						'validate_callback' => static function ( $value ) {
							return is_string( $value ) && strlen( $value ) <= 8000;
						},
					),
					'page'  => array(
						'type'              => 'integer',
						'default'           => 1,
						'minimum'           => 1,
						'maximum'           => 100,
						'sanitize_callback' => 'absint',
					),
					'term'  => array(
						'type'              => 'integer',
						'default'           => 0,
						'sanitize_callback' => 'absint',
					),
					'post'  => array(
						'type'              => 'integer',
						'default'           => 0,
						'sanitize_callback' => 'absint',
					),
				),
			)
		);
	}

	/**
	 * Return rendered cards for a page / filter term.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response
	 */
	public static function get_posts( \WP_REST_Request $request ) {
		$attrs = Query::normalize( json_decode( $request['attrs'], true ) );

		// The current post only scopes "related" and "exclude current"; it must itself be public.
		$current = (int) $request['post'];
		if ( $current && ! is_post_publicly_viewable( $current ) ) {
			$current = 0;
		}

		$query = new \WP_Query( Query::args( $attrs, (int) $request['page'], (int) $request['term'], $current, true ) );

		// Account for the block's offset when working out whether more pages exist.
		$available = max( 0, (int) $query->found_posts - $attrs['offset'] );
		$shown     = (int) $request['page'] * $attrs['perPage'];

		$response = new \WP_REST_Response(
			array(
				'html'    => Card::render_all( $query, $attrs ),
				'count'   => count( $query->posts ),
				'hasMore' => $shown < $available,
			)
		);
		$response->header( 'Cache-Control', 'public, max-age=300' );
		return $response;
	}
}
