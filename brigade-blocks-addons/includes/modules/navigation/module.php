<?php
/**
 * Navigation module — server bootstrap. Loaded only while the module is active.
 *
 * Breadcrumbs: the trail for the page being viewed (trail()).
 *
 * Table of Contents: the headings of a post (headings()), read from its blocks
 * (core/heading and Brigade Heading, including synced patterns). Headings without an
 * HTML anchor get one — a slug of their text — both in the list and, through a
 * render_block filter, on the heading itself, for posts that contain the block.
 * Nothing is stored in post content.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Navigation;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// ------------------------------------------------------------------ Headings

/**
 * Heading details from a parsed block, or null for other blocks.
 *
 * @param array $block Parsed block.
 * @return array|null { level: int, text: string, anchor: string }
 */
function heading_from_block( array $block ) {
	$name  = isset( $block['blockName'] ) ? $block['blockName'] : '';
	$attrs = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : array();

	if ( 'core/heading' === $name ) {
		$html   = isset( $block['innerHTML'] ) ? (string) $block['innerHTML'] : '';
		$level  = isset( $attrs['level'] ) ? (int) $attrs['level'] : 2;
		$anchor = isset( $attrs['anchor'] ) ? (string) $attrs['anchor'] : '';
		if ( '' === $anchor && preg_match( '/<h[1-6][^>]*\sid="([^"]+)"/i', $html, $m ) ) {
			$anchor = html_entity_decode( $m[1], ENT_QUOTES );
		}
		$text = $html;
	} elseif ( 'wpbb/heading' === $name ) {
		$level  = isset( $attrs['level'] ) ? (int) $attrs['level'] : 2;
		$anchor = isset( $attrs['anchor'] ) ? (string) $attrs['anchor'] : '';
		$text   = isset( $attrs['content'] ) ? (string) $attrs['content'] : '';
	} else {
		return null;
	}

	$text = trim( preg_replace( '/\s+/', ' ', html_entity_decode( wp_strip_all_tags( $text ), ENT_QUOTES, 'UTF-8' ) ) );
	if ( '' === $text || $level < 1 || $level > 6 ) {
		return null;
	}
	return array(
		'level'  => $level,
		'text'   => $text,
		'anchor' => $anchor,
	);
}

/**
 * Walk blocks in document order, collecting headings.
 *
 * @param array $blocks Parsed blocks.
 * @param array $out    Collected headings (by reference).
 * @param int   $depth  Synced-pattern nesting depth (guards against loops).
 * @return void
 */
function collect( array $blocks, array &$out, $depth = 0 ) {
	foreach ( $blocks as $block ) {
		$heading = heading_from_block( $block );
		if ( $heading ) {
			$out[] = $heading;
		}
		if ( 'core/block' === ( isset( $block['blockName'] ) ? $block['blockName'] : '' ) && ! empty( $block['attrs']['ref'] ) && $depth < 3 ) {
			$pattern = get_post( (int) $block['attrs']['ref'] );
			if ( $pattern && 'wp_block' === $pattern->post_type && 'publish' === $pattern->post_status ) {
				collect( parse_blocks( $pattern->post_content ), $out, $depth + 1 );
			}
		}
		if ( ! empty( $block['innerBlocks'] ) ) {
			collect( $block['innerBlocks'], $out, $depth );
		}
	}
}

/**
 * A post's headings, each with a unique `id` (its anchor, or a slug of its text).
 *
 * @param int $post_id Post ID.
 * @return array[] { level, text, anchor, id }
 */
function headings( $post_id ) {
	static $cache = array();
	$post_id      = (int) $post_id;
	if ( isset( $cache[ $post_id ] ) ) {
		return $cache[ $post_id ];
	}

	$post = $post_id ? get_post( $post_id ) : null;
	$list = array();
	if ( $post && has_blocks( $post->post_content ) ) {
		collect( parse_blocks( $post->post_content ), $list );
	}

	// Explicit anchors are reserved first so generated ids never collide with them.
	$used = array();
	foreach ( $list as $heading ) {
		if ( '' !== $heading['anchor'] ) {
			$used[ $heading['anchor'] ] = true;
		}
	}
	foreach ( $list as $i => $heading ) {
		if ( '' !== $heading['anchor'] ) {
			$list[ $i ]['id'] = $heading['anchor'];
			continue;
		}
		$base = sanitize_title( $heading['text'] );
		$base = '' !== $base ? $base : 'section';
		$id   = $base;
		for ( $n = 2; isset( $used[ $id ] ); $n++ ) {
			$id = $base . '-' . $n;
		}
		$used[ $id ]      = true;
		$list[ $i ]['id'] = $id;
	}

	/**
	 * Filter the headings listed by the Table of Contents block.
	 *
	 * @param array[] $list    Headings: { level, text, anchor, id }.
	 * @param int     $post_id Post ID.
	 */
	$cache[ $post_id ] = (array) apply_filters( 'wpbb_toc_headings', $list, $post_id );
	return $cache[ $post_id ];
}

/**
 * Give headings without an anchor the id the Table of Contents links to, in posts that
 * contain the block. Matched by text, in document order.
 *
 * @param string $content Rendered block.
 * @param array  $block   Parsed block.
 * @return string
 */
function add_heading_id( $content, $block ) {
	static $consumed = array();

	$post_id = (int) get_the_ID();
	if ( ! $post_id || ! has_block( 'wpbb/table-of-contents', $post_id ) ) {
		return $content;
	}
	$heading = heading_from_block( $block );
	if ( ! $heading || '' !== $heading['anchor'] ) {
		return $content;
	}

	foreach ( headings( $post_id ) as $i => $item ) {
		$key = $post_id . ':' . $i;
		if ( isset( $consumed[ $key ] ) || '' !== $item['anchor'] || $item['text'] !== $heading['text'] ) {
			continue;
		}
		$consumed[ $key ] = true;

		$tags = new \WP_HTML_Tag_Processor( $content );
		while ( $tags->next_tag() ) {
			if ( preg_match( '/^H[1-6]$/', $tags->get_tag() ) ) {
				if ( null === $tags->get_attribute( 'id' ) ) {
					$tags->set_attribute( 'id', $item['id'] );
				}
				return $tags->get_updated_html();
			}
		}
		return $content;
	}
	return $content;
}
add_filter( 'render_block_core/heading', __NAMESPACE__ . '\add_heading_id', 10, 2 );
add_filter( 'render_block_wpbb/heading', __NAMESPACE__ . '\add_heading_id', 10, 2 );

/**
 * Nest a flat heading list by level.
 *
 * @param array[] $list Headings with `level`.
 * @return array[] Each item gains `children`.
 */
function nest( array $list ) {
	$root  = array( 'level' => 0, 'children' => array() );
	$stack = array( &$root );
	foreach ( $list as $item ) {
		$item['children'] = array();
		while ( count( $stack ) > 1 && $stack[ count( $stack ) - 1 ]['level'] >= $item['level'] ) {
			array_pop( $stack );
		}
		$parent               = &$stack[ count( $stack ) - 1 ];
		$parent['children'][] = $item;
		$stack[]              = &$parent['children'][ count( $parent['children'] ) - 1 ];
		unset( $parent );
	}
	return $root['children'];
}

// ---------------------------------------------------------------- Breadcrumbs

/**
 * Term and its ancestors, root first.
 *
 * @param \WP_Term $term Term.
 * @return array[] { label, url }
 */
function term_trail( $term ) {
	$crumbs = array();
	foreach ( array_reverse( get_ancestors( $term->term_id, $term->taxonomy, 'taxonomy' ) ) as $ancestor_id ) {
		$ancestor = get_term( $ancestor_id, $term->taxonomy );
		if ( $ancestor instanceof \WP_Term ) {
			$crumbs[] = array(
				'label' => $ancestor->name,
				'url'   => get_term_link( $ancestor ),
			);
		}
	}
	$crumbs[] = array(
		'label' => $term->name,
		'url'   => get_term_link( $term ),
	);
	return $crumbs;
}

/**
 * Post type archive crumb, if the type has one (Shop page for products).
 *
 * @param string $post_type Post type.
 * @return array[]
 */
function archive_trail( $post_type ) {
	if ( 'product' === $post_type && function_exists( 'wc_get_page_id' ) && wc_get_page_id( 'shop' ) > 0 ) {
		$shop = wc_get_page_id( 'shop' );
		return array(
			array(
				'label' => get_the_title( $shop ),
				'url'   => get_permalink( $shop ),
			),
		);
	}
	if ( 'post' === $post_type ) {
		$blog = (int) get_option( 'page_for_posts' );
		return $blog && 'page' === get_option( 'show_on_front' )
			? array(
				array(
					'label' => get_the_title( $blog ),
					'url'   => get_permalink( $blog ),
				),
			)
			: array();
	}
	$object = get_post_type_object( $post_type );
	$link   = get_post_type_archive_link( $post_type );
	return $object && $object->has_archive && $link
		? array(
			array(
				'label' => $object->labels->name,
				'url'   => $link,
			),
		)
		: array();
}

/**
 * Crumbs above a post: archive, then category / product category, or parent pages.
 *
 * @param \WP_Post $post Post.
 * @return array[]
 */
function post_trail( $post ) {
	$crumbs = archive_trail( $post->post_type );

	if ( is_post_type_hierarchical( $post->post_type ) ) {
		foreach ( array_reverse( get_post_ancestors( $post ) ) as $ancestor_id ) {
			$crumbs[] = array(
				'label' => get_the_title( $ancestor_id ),
				'url'   => get_permalink( $ancestor_id ),
			);
		}
		return $crumbs;
	}

	$taxonomy = 'post' === $post->post_type ? 'category' : ( 'product' === $post->post_type ? 'product_cat' : '' );
	if ( $taxonomy ) {
		$terms = get_the_terms( $post, $taxonomy );
		if ( $terms && ! is_wp_error( $terms ) ) {
			// The deepest term gives the most useful path.
			usort(
				$terms,
				static function ( $a, $b ) use ( $taxonomy ) {
					return count( get_ancestors( $b->term_id, $taxonomy, 'taxonomy' ) ) - count( get_ancestors( $a->term_id, $taxonomy, 'taxonomy' ) );
				}
			);
			$crumbs = array_merge( $crumbs, term_trail( $terms[0] ) );
		}
	}
	return $crumbs;
}

/**
 * The breadcrumb trail for the current request. The last crumb is the current page.
 *
 * @param int $post_id Post to describe when there is no front-end query (editor preview).
 * @return array[] { label, url }
 */
function trail( $post_id = 0 ) {
	$crumbs  = array();
	$current = '';

	if ( $post_id && ( wp_is_json_request() || ! did_action( 'wp' ) ) ) {
		$post = get_post( $post_id );
		if ( $post ) {
			$crumbs  = post_trail( $post );
			$current = get_the_title( $post );
		}
	} elseif ( is_front_page() ) {
		$current = '';
	} elseif ( is_home() ) {
		$current = single_post_title( '', false );
	} elseif ( is_singular() ) {
		$post    = get_queried_object();
		$crumbs  = $post instanceof \WP_Post ? post_trail( $post ) : array();
		$current = single_post_title( '', false );
	} elseif ( is_category() || is_tag() || is_tax() ) {
		$term = get_queried_object();
		if ( $term instanceof \WP_Term ) {
			$taxonomy = get_taxonomy( $term->taxonomy );
			if ( $taxonomy && ! empty( $taxonomy->object_type ) ) {
				$crumbs = archive_trail( $taxonomy->object_type[0] );
			}
			$crumbs  = array_merge( $crumbs, array_slice( term_trail( $term ), 0, -1 ) );
			$current = $term->name;
		}
	} elseif ( is_post_type_archive() ) {
		$current = post_type_archive_title( '', false );
	} elseif ( is_author() ) {
		$current = get_the_author_meta( 'display_name', (int) get_query_var( 'author' ) );
	} elseif ( is_year() ) {
		$current = get_the_date( _x( 'Y', 'yearly archives date format', 'brigade-blocks-addons' ) );
	} elseif ( is_month() ) {
		$crumbs[] = array(
			'label' => get_the_date( _x( 'Y', 'yearly archives date format', 'brigade-blocks-addons' ) ),
			'url'   => get_year_link( (int) get_query_var( 'year' ) ),
		);
		$current  = get_the_date( _x( 'F', 'monthly archives date format', 'brigade-blocks-addons' ) );
	} elseif ( is_day() ) {
		$crumbs[] = array(
			'label' => get_the_date( _x( 'Y', 'yearly archives date format', 'brigade-blocks-addons' ) ),
			'url'   => get_year_link( (int) get_query_var( 'year' ) ),
		);
		$crumbs[] = array(
			'label' => get_the_date( _x( 'F', 'monthly archives date format', 'brigade-blocks-addons' ) ),
			'url'   => get_month_link( (int) get_query_var( 'year' ), (int) get_query_var( 'monthnum' ) ),
		);
		$current  = get_the_date( _x( 'j', 'daily archives date format', 'brigade-blocks-addons' ) );
	} elseif ( is_search() ) {
		/* translators: %s: search terms */
		$current = sprintf( __( 'Search results for “%s”', 'brigade-blocks-addons' ), get_search_query() );
	} elseif ( is_404() ) {
		$current = __( 'Page not found', 'brigade-blocks-addons' );
	}

	if ( '' !== $current ) {
		$crumbs[] = array(
			'label' => $current,
			'url'   => '',
		);
	}

	// Drop crumbs whose links failed (WP_Error from get_term_link()).
	$crumbs = array_values(
		array_filter(
			$crumbs,
			static function ( $crumb ) {
				return is_string( $crumb['url'] ) && '' !== trim( wp_strip_all_tags( $crumb['label'] ) );
			}
		)
	);

	/**
	 * Filter the breadcrumb trail (without the home crumb). The last item is the current
	 * page and has an empty url.
	 *
	 * @param array[] $crumbs { label, url }.
	 */
	return (array) apply_filters( 'wpbb_breadcrumbs_trail', $crumbs );
}
