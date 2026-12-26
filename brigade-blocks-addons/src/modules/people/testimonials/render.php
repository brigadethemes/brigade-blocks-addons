<?php
/**
 * Testimonials — server render. Each testimonial is a <figure> with a <blockquote>
 * and a <figcaption>; the rating is spelled out for screen readers. Items without
 * a quote are skipped.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_items  = array_slice( array_values( (array) wpbb_attr( $attributes, 'items', array() ) ), 0, 24 );
$wpbb_inline = array(
	'strong' => array(),
	'em'     => array(),
	'br'     => array(),
);

$wpbb_rating = ! isset( $attributes['showRating'] ) || ! empty( $attributes['showRating'] );
$wpbb_avatar = ! isset( $attributes['showAvatar'] ) || ! empty( $attributes['showAvatar'] );
$wpbb_mark   = ! isset( $attributes['showQuoteIcon'] ) || ! empty( $attributes['showQuoteIcon'] );
$wpbb_slides = 'carousel' === wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'grid', 'carousel' ) );

// Decorative quotation mark.
$wpbb_mark_svg = '<svg class="wpbb-testimonial__mark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true" focusable="false"><path d="M3 18v-5.5C3 8.9 4.9 6.3 8.6 5l.9 1.6C7.4 7.6 6.4 9 6.3 11H9v7H3zm11 0v-5.5c0-3.6 1.9-6.2 5.6-7.5l.9 1.6c-2.1 1-3.1 2.4-3.2 4.4H20v7h-6z" /></svg>';

$wpbb_html = '';
foreach ( $wpbb_items as $wpbb_item ) {
	if ( ! is_array( $wpbb_item ) ) {
		continue;
	}
	$wpbb_quote = isset( $wpbb_item['quote'] ) && is_string( $wpbb_item['quote'] ) ? wp_kses( $wpbb_item['quote'], $wpbb_inline ) : '';
	if ( '' === trim( wp_strip_all_tags( $wpbb_quote ) ) ) {
		continue;
	}
	$wpbb_name  = isset( $wpbb_item['name'] ) && is_string( $wpbb_item['name'] ) ? sanitize_text_field( $wpbb_item['name'] ) : '';
	$wpbb_role  = isset( $wpbb_item['role'] ) && is_string( $wpbb_item['role'] ) ? sanitize_text_field( $wpbb_item['role'] ) : '';
	$wpbb_stars = isset( $wpbb_item['rating'] ) ? max( 0, min( 5, (int) $wpbb_item['rating'] ) ) : 0;

	$wpbb_img = '';
	if ( $wpbb_avatar ) {
		$wpbb_img_id = isset( $wpbb_item['id'] ) ? absint( $wpbb_item['id'] ) : 0;
		if ( $wpbb_img_id ) {
			$wpbb_img = wp_get_attachment_image( $wpbb_img_id, 'thumbnail', false, array( 'class' => 'wpbb-testimonial__avatar', 'alt' => '' ) );
		}
		if ( '' === $wpbb_img && ! empty( $wpbb_item['url'] ) && is_string( $wpbb_item['url'] ) ) {
			$wpbb_img = '<img class="wpbb-testimonial__avatar" src="' . esc_url( $wpbb_item['url'] ) . '" alt="" width="56" height="56" loading="lazy" decoding="async" />';
		}
	}

	$wpbb_stars_html = '';
	if ( $wpbb_rating && $wpbb_stars ) {
		$wpbb_stars_html = '<p class="wpbb-testimonial__rating"><span class="wpbb-sr-only">'
			/* translators: %d: number of stars, 1 to 5 */
			. esc_html( sprintf( _n( 'Rated %d out of 5 star', 'Rated %d out of 5 stars', $wpbb_stars, 'brigade-blocks-addons' ), $wpbb_stars ) )
			. '</span><span class="wpbb-testimonial__stars" aria-hidden="true">';
		for ( $wpbb_s = 1; $wpbb_s <= 5; $wpbb_s++ ) {
			$wpbb_stars_html .= wpbb_icon( 'star', array( 'size' => 18, 'class' => $wpbb_s <= $wpbb_stars ? 'is-filled' : 'is-empty' ) );
		}
		$wpbb_stars_html .= '</span></p>';
	}

	$wpbb_caption = '';
	if ( '' !== $wpbb_name || '' !== $wpbb_role || '' !== $wpbb_img ) {
		$wpbb_caption = '<figcaption class="wpbb-testimonial__author">' . $wpbb_img
			. '<span class="wpbb-testimonial__who">'
			. ( '' !== $wpbb_name ? '<cite class="wpbb-testimonial__name">' . esc_html( $wpbb_name ) . '</cite>' : '' )
			. ( '' !== $wpbb_role ? '<span class="wpbb-testimonial__role">' . esc_html( $wpbb_role ) . '</span>' : '' )
			. '</span></figcaption>';
	}

	$wpbb_html .= '<figure class="wpbb-testimonial">'
		. ( $wpbb_mark ? $wpbb_mark_svg : '' )
		. $wpbb_stars_html
		. '<blockquote class="wpbb-testimonial__quote"><p>' . $wpbb_quote . '</p></blockquote>'
		. $wpbb_caption
		. '</figure>';
}

if ( '' === $wpbb_html ) {
	return;
}

$wpbb_extra = array(
	'class' => wpbb_classes(
		array(
			'wpbb-testimonials',
			'is-layout-' . ( $wpbb_slides ? 'carousel' : 'grid' ),
			'is-style-' . wpbb_enum( wpbb_attr( $attributes, 'cardStyle' ), array( 'card', 'tint', 'plain' ) ),
			'has-text-align-' . wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'left', 'center' ) ),
		)
	),
	'style' => wpbb_style(
		array(
			'--wpbb-cols'   => (string) max( 1, min( 4, (int) wpbb_attr( $attributes, 'columns', 3 ) ) ),
			'--wpbb-cols-t' => (string) max( 1, min( 3, (int) wpbb_attr( $attributes, 'columnsTablet', 2 ) ) ),
			'--wpbb-cols-m' => (string) max( 1, min( 2, (int) wpbb_attr( $attributes, 'columnsMobile', 1 ) ) ),
			'--wpbb-gap'    => max( 0, min( 80, (int) wpbb_attr( $attributes, 'gap', 24 ) ) ) . 'px',
		)
	),
);
if ( $wpbb_slides ) {
	$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, __( 'Testimonials', 'brigade-blocks-addons' ) ) );
}

printf(
	'<div %1$s><div class="wpbb-testimonials__items"%2$s>%3$s</div>%4$s</div>',
	wp_kses_data( get_block_wrapper_attributes( $wpbb_extra ) ),
	$wpbb_slides ? ' tabindex="0" data-wpbb-track' : '',
	wp_kses( $wpbb_html, wpbb_allowed_html() ),
	wp_kses( $wpbb_slides ? wpbb_carousel_controls( $attributes ) : '', wpbb_allowed_html() )
);
