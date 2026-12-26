<?php
/**
 * Posts module — card renderer. One source of truth for card markup, used by the
 * block render, the editor preview (via the block renderer) and the AJAX endpoint.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Posts;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Card renderer.
 */
class Card {

	/**
	 * Render the cards of a query.
	 *
	 * @param \WP_Query $query Query.
	 * @param array     $a     Normalized attributes.
	 * @return string
	 */
	public static function render_all( \WP_Query $query, array $a ) {
		$html = '';
		foreach ( $query->posts as $post ) {
			$html .= self::render( $post, $a );
		}
		return $html;
	}

	/**
	 * Estimated reading time in minutes.
	 *
	 * @param \WP_Post $post Post.
	 * @return int
	 */
	private static function read_minutes( \WP_Post $post ) {
		$words = str_word_count( wp_strip_all_tags( strip_shortcodes( $post->post_content ) ) );
		return max( 1, (int) ceil( $words / 220 ) );
	}

	/**
	 * Render one card.
	 *
	 * @param \WP_Post $post Post.
	 * @param array    $a    Normalized attributes.
	 * @return string
	 */
	public static function render( \WP_Post $post, array $a ) {
		$url   = get_permalink( $post );
		$title = get_the_title( $post );
		if ( '' === trim( $title ) ) {
			$title = __( '(no title)', 'brigade-blocks-addons' );
		}
		$slider  = 'slider' === $a['layout'];
		$overlay = 'overlay' === $a['cardStyle'] || $slider;

		$classes = array(
			'wpbb-post',
			'is-style-' . ( $slider ? 'overlay' : $a['cardStyle'] ),
			'has-image' => $a['showImage'] && has_post_thumbnail( $post ),
		);

		// Media. The image link is hidden from assistive tech: the title link is the one link per card.
		$media = '';
		if ( $a['showImage'] && has_post_thumbnail( $post ) ) {
			$size  = 'compact' === $a['cardStyle'] ? 'thumbnail' : ( $slider ? 'large' : $a['imageSize'] );
			$img   = get_the_post_thumbnail( $post, $size, array( 'class' => 'wpbb-post__img', 'alt' => '' ) );
			$ratio = 'compact' === $a['cardStyle'] ? '1/1' : $a['imageRatio'];
			$style = 'auto' !== $ratio && 'masonry' !== $a['layout'] ? ' style="aspect-ratio:' . esc_attr( $ratio ) . '"' : '';
			$media = '<a class="wpbb-post__media" href="' . esc_url( $url ) . '" tabindex="-1" aria-hidden="true"' . $style . '>' . $img . '</a>';
		}

		// Terms: first two public, non-default terms of the first hierarchical taxonomy (usually categories).
		$terms_html = '';
		if ( $a['showTerms'] && 'compact' !== $a['cardStyle'] ) {
			foreach ( get_object_taxonomies( $post->post_type, 'objects' ) as $taxonomy ) {
				if ( ! $taxonomy->public || ! $taxonomy->hierarchical ) {
					continue;
				}
				$terms = get_the_terms( $post, $taxonomy->name );
				if ( $terms && ! is_wp_error( $terms ) ) {
					foreach ( array_slice( $terms, 0, 2 ) as $term ) {
						$terms_html .= '<a class="wpbb-post__term" href="' . esc_url( get_term_link( $term ) ) . '">' . esc_html( $term->name ) . '</a>';
					}
				}
				break;
			}
			if ( '' !== $terms_html ) {
				$terms_html = '<div class="wpbb-post__terms">' . $terms_html . '</div>';
			}
		}

		// Meta line.
		$meta = array();
		if ( $a['showDate'] ) {
			$meta[] = '<time datetime="' . esc_attr( get_the_date( 'c', $post ) ) . '">' . esc_html( get_the_date( '', $post ) ) . '</time>';
		}
		if ( $a['showAuthor'] && 'compact' !== $a['cardStyle'] && post_type_supports( $post->post_type, 'author' ) ) {
			$meta[] = '<span class="wpbb-post__author">' . esc_html( get_the_author_meta( 'display_name', $post->post_author ) ) . '</span>';
		}
		if ( $a['showReadTime'] && 'compact' !== $a['cardStyle'] ) {
			/* translators: %d: minutes */
			$meta[] = '<span>' . esc_html( sprintf( _n( '%d min read', '%d min read', self::read_minutes( $post ), 'brigade-blocks-addons' ), self::read_minutes( $post ) ) ) . '</span>';
		}
		$meta_html = $meta ? '<div class="wpbb-post__meta">' . implode( '<span class="wpbb-post__dot" aria-hidden="true"></span>', $meta ) . '</div>' : '';

		// Excerpt.
		$excerpt_html = '';
		if ( $a['showExcerpt'] && 'compact' !== $a['cardStyle'] && ! post_password_required( $post ) ) {
			$excerpt = wp_trim_words( get_the_excerpt( $post ), $a['excerptLength'], '…' );
			if ( '' !== $excerpt ) {
				$excerpt_html = '<p class="wpbb-post__excerpt">' . esc_html( $excerpt ) . '</p>';
			}
		}

		// Read more. Visually "Read more", announced as "Read more about {title}".
		$more_html = '';
		if ( $a['showReadMore'] && 'compact' !== $a['cardStyle'] && ! $overlay ) {
			$label     = '' !== $a['readMoreText'] ? $a['readMoreText'] : __( 'Read more', 'brigade-blocks-addons' );
			$more_html = '<a class="wpbb-post__more" href="' . esc_url( $url ) . '" tabindex="-1" aria-hidden="true">'
				. esc_html( $label ) . wpbb_icon( 'arrow-right', array( 'size' => 16 ) ) . '</a>';
		}

		$tag   = tag_escape( $a['titleTag'] );
		$title = '<' . $tag . ' class="wpbb-post__title"><a href="' . esc_url( $url ) . '">' . esc_html( wp_strip_all_tags( $title ) ) . '</a></' . $tag . '>';

		return sprintf(
			'<article class="%1$s">%2$s<div class="wpbb-post__body">%3$s%4$s%5$s%6$s%7$s</div></article>',
			esc_attr( wpbb_classes( $classes ) ),
			$media,
			$terms_html,
			$title,
			$meta_html,
			$excerpt_html,
			$more_html
		);
	}
}
