<?php
/**
 * Posts module — query builder.
 *
 * Every Posts query (server render, editor preview and the AJAX endpoint) goes through
 * normalize() and args(), so the same allow-list applies everywhere:
 * only public, viewable post types; only published, non-password-protected posts;
 * bounded page sizes and offsets.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Posts;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Query builder.
 */
class Query {

	const MAX_PER_PAGE = 24;
	const MAX_OFFSET   = 100;

	/**
	 * Attributes that affect the query or the card markup. Anything else sent by a
	 * client is ignored.
	 *
	 * @return array name => default
	 */
	public static function defaults() {
		return array(
			'source'        => 'query',
			'postType'      => 'post',
			'perPage'       => 6,
			'offset'        => 0,
			'orderBy'       => 'date',
			'order'         => 'desc',
			'taxQuery'      => array(),
			'authors'       => array(),
			'include'       => array(),
			'exclude'       => array(), // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Block attribute name, not a query argument.
			'excludeCurrent' => true,
			'layout'        => 'grid',
			'cardStyle'     => 'card',
			'imageSize'     => 'medium_large',
			'imageRatio'    => '3/2',
			'showImage'     => true,
			'showTerms'     => true,
			'showDate'      => true,
			'showAuthor'    => true,
			'showReadTime'  => false,
			'showExcerpt'   => true,
			'excerptLength' => 20,
			'showReadMore'  => true,
			'readMoreText'  => '',
			'titleTag'      => 'h3',
			'filterTaxonomy' => '',
		);
	}

	/**
	 * Public post types a Posts block may list.
	 *
	 * @return string[]
	 */
	public static function allowed_post_types() {
		$types = get_post_types(
			array(
				'public'             => true,
				'publicly_queryable' => true,
			)
		);
		unset( $types['attachment'] );
		// Pages are public but not publicly_queryable in the same way; allow them explicitly.
		$types['page'] = 'page';

		/**
		 * Filter the post types the Posts block may query.
		 *
		 * @param string[] $types Post type names.
		 */
		return array_values( (array) apply_filters( 'wpbb_posts_allowed_post_types', $types ) );
	}

	/**
	 * Clean untrusted attributes (from post content or an AJAX request).
	 *
	 * @param array $raw Raw attributes.
	 * @return array
	 */
	public static function normalize( $raw ) {
		$raw = is_array( $raw ) ? $raw : array();
		$a   = wp_parse_args( array_intersect_key( $raw, self::defaults() ), self::defaults() );

		$a['source']    = wpbb_enum( $a['source'], array( 'query', 'recent', 'related' ) );
		$a['postType']  = in_array( $a['postType'], self::allowed_post_types(), true ) ? $a['postType'] : 'post';
		$a['perPage']   = max( 1, min( self::MAX_PER_PAGE, (int) $a['perPage'] ) );
		$a['offset']    = max( 0, min( self::MAX_OFFSET, (int) $a['offset'] ) );
		$a['orderBy']   = wpbb_enum( $a['orderBy'], array( 'date', 'modified', 'title', 'comment_count', 'rand', 'menu_order' ) );
		$a['order']     = wpbb_enum( strtolower( (string) $a['order'] ), array( 'desc', 'asc' ) );
		$a['authors']   = self::ids( $a['authors'] );
		$a['include']   = self::ids( $a['include'] );
		$a['exclude']   = self::ids( $a['exclude'] ); // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_exclude -- Block attribute name, not a query argument.
		$a['layout']    = wpbb_enum( $a['layout'], array( 'grid', 'list', 'masonry', 'carousel', 'slider' ) );
		$a['cardStyle'] = wpbb_enum( $a['cardStyle'], array( 'card', 'plain', 'overlay', 'compact' ) );
		$a['imageSize'] = in_array( $a['imageSize'], get_intermediate_image_sizes(), true ) || 'full' === $a['imageSize'] ? $a['imageSize'] : 'medium_large';
		$a['imageRatio'] = wpbb_enum( $a['imageRatio'], array( '3/2', 'auto', '1/1', '4/3', '16/9', '3/4' ) );
		$a['excerptLength'] = max( 5, min( 80, (int) $a['excerptLength'] ) );
		$a['readMoreText']  = sanitize_text_field( $a['readMoreText'] );
		$a['titleTag']      = wpbb_enum( $a['titleTag'], array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) );

		foreach ( array( 'excludeCurrent', 'showImage', 'showTerms', 'showDate', 'showAuthor', 'showReadTime', 'showExcerpt', 'showReadMore' ) as $flag ) {
			$a[ $flag ] = (bool) $a[ $flag ];
		}

		// Tax query: [ { taxonomy, terms: [ids] } ], only public taxonomies of the post type.
		$taxonomies = get_object_taxonomies( $a['postType'], 'objects' );
		$clean_tax  = array();
		foreach ( (array) $a['taxQuery'] as $clause ) {
			if ( ! is_array( $clause ) || empty( $clause['taxonomy'] ) || ! isset( $taxonomies[ $clause['taxonomy'] ] ) || ! $taxonomies[ $clause['taxonomy'] ]->public ) {
				continue;
			}
			$terms = self::ids( isset( $clause['terms'] ) ? $clause['terms'] : array() );
			if ( $terms ) {
				$clean_tax[] = array(
					'taxonomy' => $clause['taxonomy'],
					'terms'    => $terms,
				);
			}
		}
		$a['taxQuery'] = $clean_tax;

		$a['filterTaxonomy'] = isset( $taxonomies[ $a['filterTaxonomy'] ] ) && $taxonomies[ $a['filterTaxonomy'] ]->public ? $a['filterTaxonomy'] : '';

		return $a;
	}

	/**
	 * Positive integer IDs, de-duplicated, capped.
	 *
	 * @param mixed $value IDs.
	 * @return int[]
	 */
	private static function ids( $value ) {
		$ids = array_filter( array_map( 'absint', (array) $value ) );
		return array_slice( array_values( array_unique( $ids ) ), 0, 100 );
	}

	/**
	 * Build WP_Query args.
	 *
	 * @param array $a        Normalized attributes.
	 * @param int   $page     1-based page.
	 * @param int   $term_id  Optional filter term (from the filter bar).
	 * @param int   $current  Current post ID (for excludeCurrent and related posts).
	 * @param bool  $paginate Whether the total is needed (load more).
	 * @return array
	 */
	public static function args( array $a, $page = 1, $term_id = 0, $current = 0, $paginate = false ) {
		$page = max( 1, (int) $page );

		$args = array(
			'post_type'           => $a['postType'],
			'post_status'         => 'publish',
			'has_password'        => false,
			'posts_per_page'      => $a['perPage'],
			'offset'              => $a['offset'] + ( $page - 1 ) * $a['perPage'],
			'orderby'             => $a['orderBy'],
			'order'               => strtoupper( $a['order'] ),
			'ignore_sticky_posts' => true,
			'no_found_rows'       => ! $paginate,
			'suppress_filters'    => false,
		);

		if ( 'recent' === $a['source'] ) {
			$args['orderby'] = 'date';
			$args['order']   = 'DESC';
		}

		$exclude = $a['exclude'];
		if ( $current && ( $a['excludeCurrent'] || 'related' === $a['source'] ) ) {
			$exclude[] = (int) $current;
		}
		if ( $exclude ) {
			// Posts the editor chose to hide (plus the current post): a short list of IDs,
			// capped by self::ids(), on a query limited to MAX_PER_PAGE results.
			$args['post__not_in'] = $exclude; // phpcs:ignore WordPressVIPMinimum.Performance.WPQueryParams.PostNotIn_post__not_in
		}
		if ( $a['include'] ) {
			$args['post__in'] = $a['include'];
			if ( 'date' === $a['orderBy'] && ! $paginate ) {
				$args['orderby'] = 'post__in';
			}
		}
		if ( $a['authors'] ) {
			$args['author__in'] = $a['authors'];
		}

		$tax_query = array();
		foreach ( $a['taxQuery'] as $clause ) {
			$tax_query[] = array(
				'taxonomy' => $clause['taxonomy'],
				'field'    => 'term_id',
				'terms'    => $clause['terms'],
			);
		}

		// Related: share any category or tag with the current post.
		if ( 'related' === $a['source'] && $current ) {
			$related = array( 'relation' => 'OR' );
			foreach ( get_object_taxonomies( get_post_type( $current ), 'objects' ) as $taxonomy ) {
				if ( ! $taxonomy->public || ! $taxonomy->show_ui ) {
					continue;
				}
				$terms = wp_get_post_terms( $current, $taxonomy->name, array( 'fields' => 'ids' ) );
				if ( $terms && ! is_wp_error( $terms ) ) {
					$related[] = array(
						'taxonomy' => $taxonomy->name,
						'field'    => 'term_id',
						'terms'    => $terms,
					);
				}
			}
			if ( count( $related ) > 1 ) {
				$tax_query[] = $related;
			}
			$args['post_type'] = get_post_type( $current ) ? get_post_type( $current ) : $a['postType'];
		}

		if ( $term_id && $a['filterTaxonomy'] ) {
			$tax_query[] = array(
				'taxonomy' => $a['filterTaxonomy'],
				'field'    => 'term_id',
				'terms'    => array( (int) $term_id ),
			);
		}

		if ( $tax_query ) {
			$args['tax_query'] = array_merge( array( 'relation' => 'AND' ), $tax_query ); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
		}

		/**
		 * Filter the WP_Query args of a Posts block.
		 *
		 * @param array $args WP_Query args.
		 * @param array $a    Normalized block attributes.
		 */
		return apply_filters( 'wpbb_posts_query_args', $args, $a );
	}

	/**
	 * Terms for the filter bar: the selected terms of that taxonomy if any, else the most used.
	 *
	 * @param array $a Normalized attributes.
	 * @return \WP_Term[]
	 */
	public static function filter_terms( array $a ) {
		if ( '' === $a['filterTaxonomy'] ) {
			return array();
		}
		foreach ( $a['taxQuery'] as $clause ) {
			if ( $clause['taxonomy'] === $a['filterTaxonomy'] ) {
				$terms = get_terms(
					array(
						'taxonomy'   => $a['filterTaxonomy'],
						'include'    => $clause['terms'],
						'hide_empty' => true,
					)
				);
				return is_wp_error( $terms ) ? array() : $terms;
			}
		}
		$terms = get_terms(
			array(
				'taxonomy'   => $a['filterTaxonomy'],
				'orderby'    => 'count',
				'order'      => 'DESC',
				'number'     => 8,
				'hide_empty' => true,
			)
		);
		return is_wp_error( $terms ) ? array() : $terms;
	}
}
