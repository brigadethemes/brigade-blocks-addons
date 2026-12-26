<?php
/**
 * Dynamic Content — server render of one field of the current post.
 *
 * Values come from WPBB\Dynamic_Values, which holds the shared safety rules (viewable
 * posts only, nothing from password-protected posts, protected meta keys refused).
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

use WPBB\Dynamic_Values;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_post = Dynamic_Values::viewable_post( ! empty( $block->context['postId'] ) ? (int) $block->context['postId'] : (int) get_the_ID() );
if ( ! $wpbb_post ) {
	return;
}

$wpbb_field = wpbb_enum( wpbb_attr( $attributes, 'field' ), array( 'title', 'excerpt', 'date', 'modified', 'author', 'terms', 'comments', 'reading-time', 'meta' ) );
$wpbb_link  = ! empty( $attributes['linkToPost'] ) && 'terms' !== $wpbb_field;
$wpbb_value = ''; // Plain text, escaped on output…
$wpbb_html  = ''; // …or pre-built safe HTML (terms, which link to their archives).

if ( 'terms' === $wpbb_field ) {
	$wpbb_tax = sanitize_key( wpbb_attr( $attributes, 'taxonomy', 'category' ) );
	$wpbb_obj = get_taxonomy( $wpbb_tax );
	if ( $wpbb_obj && $wpbb_obj->public && is_object_in_taxonomy( $wpbb_post->post_type, $wpbb_tax ) ) {
		$wpbb_terms = get_the_terms( $wpbb_post, $wpbb_tax );
		if ( $wpbb_terms && ! is_wp_error( $wpbb_terms ) ) {
			$wpbb_links = array();
			foreach ( $wpbb_terms as $wpbb_term ) {
				$wpbb_links[] = '<a class="wpbb-dynamic__term" href="' . esc_url( get_term_link( $wpbb_term ) ) . '">' . esc_html( $wpbb_term->name ) . '</a>';
			}
			$wpbb_html = implode( '<span class="wpbb-dynamic__sep">, </span>', $wpbb_links );
		}
	}
} else {
	$wpbb_value = Dynamic_Values::post_field(
		$wpbb_post,
		$wpbb_field,
		array(
			'dateFormat' => wpbb_attr( $attributes, 'dateFormat' ),
			'metaKey'    => (string) wpbb_attr( $attributes, 'metaKey' ),
		)
	);
}

if ( '' === $wpbb_value && '' === $wpbb_html ) {
	$wpbb_value = trim( (string) wpbb_attr( $attributes, 'fallback' ) );
	if ( '' === $wpbb_value ) {
		return;
	}
}

$wpbb_inner = '' !== $wpbb_html ? $wpbb_html : esc_html( $wpbb_value );
if ( $wpbb_link && '' === $wpbb_html ) {
	$wpbb_inner = '<a href="' . esc_url( get_permalink( $wpbb_post ) ) . '">' . $wpbb_inner . '</a>';
}

$wpbb_prefix = wpbb_attr( $attributes, 'prefix' );
$wpbb_suffix = wpbb_attr( $attributes, 'suffix' );
$wpbb_tag    = wpbb_enum( wpbb_attr( $attributes, 'tagName' ), array( 'p', 'span', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' ) );
$wpbb_align  = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'left', 'center', 'right' ) );
$wpbb_icon   = wpbb_icon( wpbb_attr( $attributes, 'icon' ), array( 'size' => 18 ) );

printf(
	'<%1$s %2$s>%3$s%4$s<span class="wpbb-dynamic__value">%5$s</span>%6$s</%1$s>',
	tag_escape( $wpbb_tag ),
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => wpbb_classes( array( 'wpbb-dynamic', 'is-field-' . $wpbb_field, 'has-text-align-' . $wpbb_align ) ) ) ) ),
	wp_kses( $wpbb_icon, wpbb_allowed_html() ),
	// Real spaces (not just the visual flex gap) so screen readers and copy/paste get "Filed under Design".
	'' !== $wpbb_prefix ? '<span class="wpbb-dynamic__prefix">' . esc_html( $wpbb_prefix ) . '</span> ' : '',
	wp_kses( $wpbb_inner, wpbb_allowed_html() ),
	'' !== $wpbb_suffix ? ' <span class="wpbb-dynamic__suffix">' . esc_html( $wpbb_suffix ) . '</span>' : ''
);
