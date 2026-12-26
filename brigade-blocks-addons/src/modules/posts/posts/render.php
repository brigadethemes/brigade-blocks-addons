<?php
/**
 * Posts — server render (grid, list, masonry, carousel, slider; recent/related sources).
 *
 * Scripts are enqueued here, only when the chosen layout or feature needs them:
 * carousel/slider → the shared wpbb-carousel; load more / filter → wpbb-posts-ajax.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

use WPBB\Modules\Posts\Query;
use WPBB\Modules\Posts\Card;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Query::class ) ) {
	return; // Posts module bootstrap not loaded.
}

$wpbb_a       = Query::normalize( $attributes );
$wpbb_slides  = in_array( $wpbb_a['layout'], array( 'carousel', 'slider' ), true );
$wpbb_paging  = $wpbb_slides ? 'none' : wpbb_enum( wpbb_attr( $attributes, 'pagination' ), array( 'none', 'load-more', 'infinite' ) );
$wpbb_filter  = $wpbb_slides || 'related' === $wpbb_a['source'] ? array() : Query::filter_terms( $wpbb_a );
$wpbb_current = ! empty( $block->context['postId'] ) ? (int) $block->context['postId'] : ( is_singular() ? get_queried_object_id() : 0 );

$wpbb_query = new WP_Query( Query::args( $wpbb_a, 1, 0, $wpbb_current, 'none' !== $wpbb_paging ) );

$wpbb_empty = wpbb_attr( $attributes, 'emptyMessage', __( 'No posts found.', 'brigade-blocks-addons' ) );
if ( ! $wpbb_query->have_posts() && ! $wpbb_filter ) {
	// Visitors see nothing; editors previewing the block get a hint.
	if ( defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' ) ) {
		printf( '<div %s><p class="wpbb-posts__empty">%s</p></div>', wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-posts' ) ) ), esc_html( $wpbb_empty ) );
	}
	return;
}

$wpbb_cols   = max( 1, min( 6, (int) wpbb_attr( $attributes, 'columns', 3 ) ) );
$wpbb_cols_t = max( 1, min( 4, (int) wpbb_attr( $attributes, 'columnsTablet', 2 ) ) );
$wpbb_cols_m = max( 1, min( 2, (int) wpbb_attr( $attributes, 'columnsMobile', 1 ) ) );
if ( 'slider' === $wpbb_a['layout'] || 'list' === $wpbb_a['layout'] ) {
	$wpbb_cols = $wpbb_cols_t = $wpbb_cols_m = 1; // phpcs:ignore Squiz.PHP.DisallowMultipleAssignments.Found
}

$wpbb_extra = array(
	'class' => wpbb_classes(
		array(
			'wpbb-posts',
			'is-layout-' . $wpbb_a['layout'],
			'is-style-' . $wpbb_a['cardStyle'],
		)
	),
	'style' => wpbb_style(
		array(
			'--wpbb-cols'   => (string) $wpbb_cols,
			'--wpbb-cols-t' => (string) $wpbb_cols_t,
			'--wpbb-cols-m' => (string) $wpbb_cols_m,
		)
	),
);

// AJAX features: the client echoes these (already normalized) attributes back to the endpoint.
if ( 'none' !== $wpbb_paging || $wpbb_filter ) {
	wp_enqueue_script( 'wpbb-posts-ajax' );
	$wpbb_extra['data-wpbb-posts'] = wp_json_encode( $wpbb_a );
	$wpbb_extra['data-post']       = (string) $wpbb_current;
	$wpbb_extra['data-paging']     = $wpbb_paging;
	// found_posts counts the skipped (offset) posts too, so subtract them — same rule as the REST endpoint.
	$wpbb_extra['data-has-more'] = ( (int) $wpbb_query->found_posts - $wpbb_a['offset'] ) > $wpbb_a['perPage'] ? '1' : '0';
}

if ( $wpbb_slides ) {
	$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, 'slider' === $wpbb_a['layout'] ? __( 'Featured posts', 'brigade-blocks-addons' ) : __( 'Posts', 'brigade-blocks-addons' ) ) );
}

$wpbb_wrapper = get_block_wrapper_attributes( $wpbb_extra );

// Filter bar.
$wpbb_filter_html = '';
if ( $wpbb_filter ) {
	$wpbb_filter_html = '<div class="wpbb-posts__filter" role="group" aria-label="' . esc_attr__( 'Filter posts', 'brigade-blocks-addons' ) . '">'
		. '<button type="button" class="wpbb-posts__filter-btn is-active" data-term="0" aria-pressed="true">' . esc_html__( 'All', 'brigade-blocks-addons' ) . '</button>';
	foreach ( $wpbb_filter as $wpbb_term ) {
		$wpbb_filter_html .= '<button type="button" class="wpbb-posts__filter-btn" data-term="' . (int) $wpbb_term->term_id . '" aria-pressed="false">' . esc_html( $wpbb_term->name ) . '</button>';
	}
	$wpbb_filter_html .= '</div>';
}

$wpbb_items = $wpbb_query->have_posts()
	? Card::render_all( $wpbb_query, $wpbb_a )
	: '<p class="wpbb-posts__empty">' . esc_html( $wpbb_empty ) . '</p>';

// Footer: carousel controls or load-more.
$wpbb_footer = '';
if ( $wpbb_slides ) {
	$wpbb_footer = wpbb_carousel_controls( $attributes );
} elseif ( 'none' !== $wpbb_paging ) {
	$wpbb_more_text = wpbb_attr( $attributes, 'loadMoreText', __( 'Load more', 'brigade-blocks-addons' ) );
	// Hidden until the script confirms more pages exist; without JavaScript there is no dead button.
	$wpbb_footer = '<div class="wpbb-posts__more" hidden>'
		. ( 'load-more' === $wpbb_paging
			? '<button type="button" class="wpbb-posts__load">' . esc_html( $wpbb_more_text ) . '</button>'
			: '<span class="wpbb-posts__sentinel" aria-hidden="true"></span>' )
		. '</div>';
}
if ( 'none' !== $wpbb_paging || $wpbb_filter ) {
	$wpbb_footer .= '<p class="wpbb-sr-only" role="status" aria-live="polite"></p>';
}

printf(
	'<div %1$s>%2$s<div class="wpbb-posts__items"%3$s>%4$s</div>%5$s</div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	wp_kses( $wpbb_filter_html, wpbb_allowed_html() ),
	$wpbb_slides ? ' tabindex="0" data-wpbb-track' : '',
	wp_kses( $wpbb_items, wpbb_allowed_html() ),
	wp_kses( $wpbb_footer, wpbb_allowed_html() )
);
