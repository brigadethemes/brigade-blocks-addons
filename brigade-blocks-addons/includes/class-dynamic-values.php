<?php
/**
 * Dynamic values — one place that turns a "field" into plain text, with the safety
 * rules every dynamic feature shares (the Dynamic Content block, and extensions that
 * show post data):
 *
 * - the post must be publicly viewable, or readable by the current user;
 * - password-protected posts never reveal their excerpt, reading time or custom fields;
 * - custom fields: protected keys (is_protected_meta, e.g. "_edit_lock") are refused,
 *   only scalar values are returned, and `wpbb_dynamic_content_meta_allowed` lets sites
 *   restrict keys further;
 * - values are plain text: callers escape them for their context.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Dynamic value resolver.
 */
class Dynamic_Values {

	const POST_FIELDS = array( 'title', 'excerpt', 'date', 'modified', 'author', 'terms', 'comments', 'reading-time', 'meta', 'url' );

	/**
	 * A post the visitor may see, or null.
	 *
	 * @param int $post_id Post ID.
	 * @return \WP_Post|null
	 */
	public static function viewable_post( $post_id ) {
		$post = $post_id ? get_post( (int) $post_id ) : null;
		if ( ! $post || ! ( is_post_publicly_viewable( $post ) || current_user_can( 'read_post', $post->ID ) ) ) {
			return null;
		}
		return $post;
	}

	/**
	 * Whether a custom field may be shown.
	 *
	 * @param string $key     Meta key.
	 * @param int    $post_id Post ID.
	 * @return bool
	 */
	public static function meta_allowed( $key, $post_id ) {
		if ( '' === $key || ! preg_match( '/^[A-Za-z0-9_-]{1,191}$/', $key ) || is_protected_meta( $key, 'post' ) ) {
			return false;
		}
		/**
		 * Filter whether a custom field may be displayed by the Dynamic Content block and
		 * by extensions that use these rules.
		 *
		 * @param bool   $allowed Whether the key is allowed. Default true for non-protected keys.
		 * @param string $key     Meta key.
		 * @param int    $post_id Post ID.
		 */
		return (bool) apply_filters( 'wpbb_dynamic_content_meta_allowed', true, $key, $post_id );
	}

	/**
	 * A field of a post as plain text ('' when empty or not allowed).
	 *
	 * @param \WP_Post $post  Post (already checked with viewable_post()).
	 * @param string   $field One of POST_FIELDS.
	 * @param array    $args  Optional: dateFormat, metaKey, taxonomy.
	 * @return string
	 */
	public static function post_field( \WP_Post $post, $field, array $args = array() ) {
		$protected = post_password_required( $post );
		$format    = isset( $args['dateFormat'] ) ? sanitize_text_field( (string) $args['dateFormat'] ) : '';
		$value     = '';

		switch ( $field ) {
			case 'title':
				$value = get_the_title( $post );
				break;
			case 'url':
				$value = (string) get_permalink( $post );
				break;
			case 'excerpt':
				$value = $protected ? '' : get_the_excerpt( $post );
				break;
			case 'date':
				$value = get_the_date( $format, $post );
				break;
			case 'modified':
				$value = get_the_modified_date( $format, $post );
				break;
			case 'author':
				$value = post_type_supports( $post->post_type, 'author' ) ? get_the_author_meta( 'display_name', $post->post_author ) : '';
				break;
			case 'comments':
				$count = get_comments_number( $post );
				/* translators: %s: number of comments */
				$value = sprintf( _n( '%s comment', '%s comments', $count, 'brigade-blocks-addons' ), number_format_i18n( $count ) );
				break;
			case 'reading-time':
				$minutes = max( 1, (int) ceil( str_word_count( wp_strip_all_tags( strip_shortcodes( $post->post_content ) ) ) / 220 ) );
				/* translators: %d: minutes */
				$value = $protected ? '' : sprintf( _n( '%d min read', '%d min read', $minutes, 'brigade-blocks-addons' ), $minutes );
				break;
			case 'terms':
				$taxonomy = isset( $args['taxonomy'] ) ? sanitize_key( $args['taxonomy'] ) : 'category';
				$object   = get_taxonomy( $taxonomy );
				if ( $object && $object->public && is_object_in_taxonomy( $post->post_type, $taxonomy ) ) {
					$terms = get_the_terms( $post, $taxonomy );
					if ( $terms && ! is_wp_error( $terms ) ) {
						$value = implode( ', ', wp_list_pluck( $terms, 'name' ) );
					}
				}
				break;
			case 'meta':
				$key = isset( $args['metaKey'] ) ? (string) $args['metaKey'] : '';
				if ( ! $protected && self::meta_allowed( $key, $post->ID ) ) {
					$meta = get_post_meta( $post->ID, $key, true );
					if ( is_scalar( $meta ) ) {
						$value = (string) $meta;
					}
				}
				break;
		}

		return trim( wp_strip_all_tags( (string) $value ) );
	}
}
