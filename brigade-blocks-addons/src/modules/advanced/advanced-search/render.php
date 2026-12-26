<?php
/**
 * Advanced Search — server render. A GET form to the site's own search
 * (?s=…&post_type=…&<taxonomy query var>=slug), so it works without JavaScript and
 * the results page is the theme's. view.js adds live results from
 * /wpbb/v1/search (WPBB\Modules\Advanced\Search).
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

use WPBB\Modules\Advanced\Search;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Search::class ) ) {
	return;
}

// phpcs:disable WordPress.Security.NonceVerification.Recommended -- read-only: preselects the current search filters.
$wpbb_searchable = Search::searchable_types();
$wpbb_types      = array_values( array_intersect( array_map( 'sanitize_key', (array) wpbb_attr( $attributes, 'postTypes', array() ) ), $wpbb_searchable ) );
$wpbb_id         = wp_unique_id( 'wpbb-search-' );
$wpbb_icon_only  = 'text' !== wpbb_attr( $attributes, 'buttonStyle', 'icon' );
$wpbb_live       = ! isset( $attributes['live'] ) || ! empty( $attributes['live'] );

$wpbb_placeholder = wpbb_attr( $attributes, 'placeholder' );
$wpbb_button      = wpbb_attr( $attributes, 'buttonText' );
if ( '' === $wpbb_placeholder ) {
	$wpbb_placeholder = __( 'Search…', 'brigade-blocks-addons' );
}
if ( '' === $wpbb_button ) {
	$wpbb_button = __( 'Search', 'brigade-blocks-addons' );
}

$wpbb_filters = '';

// Post type: a dropdown, or fixed hidden values.
$wpbb_choices = $wpbb_types ? $wpbb_types : $wpbb_searchable;
if ( ! empty( $attributes['showTypeSelect'] ) && count( $wpbb_choices ) > 1 ) {
	$wpbb_current = isset( $_GET['post_type'] ) && is_string( $_GET['post_type'] ) ? sanitize_key( wp_unslash( $_GET['post_type'] ) ) : '';
	$wpbb_options = '<option value="">' . esc_html__( 'Everything', 'brigade-blocks-addons' ) . '</option>';
	foreach ( $wpbb_choices as $wpbb_type ) {
		$wpbb_object   = get_post_type_object( $wpbb_type );
		$wpbb_options .= sprintf( '<option value="%1$s"%2$s>%3$s</option>', esc_attr( $wpbb_type ), selected( $wpbb_current, $wpbb_type, false ), esc_html( $wpbb_object->labels->name ) );
	}
	$wpbb_filters .= sprintf(
		'<label class="screen-reader-text" for="%1$s-type">%2$s</label><select class="wpbb-search__filter" id="%1$s-type" name="post_type" data-filter="post_type" data-all="%3$s">%4$s</select>',
		esc_attr( $wpbb_id ),
		esc_html__( 'Content type', 'brigade-blocks-addons' ),
		esc_attr( implode( ',', $wpbb_types ) ),
		wp_kses( $wpbb_options, wpbb_allowed_html() )
	);
} elseif ( 1 === count( $wpbb_types ) ) {
	$wpbb_filters .= '<input type="hidden" name="post_type" value="' . esc_attr( $wpbb_types[0] ) . '" data-filter="post_type" />';
} else {
	foreach ( $wpbb_types as $wpbb_type ) {
		$wpbb_filters .= '<input type="hidden" name="post_type[]" value="' . esc_attr( $wpbb_type ) . '" data-filter="post_type" />';
	}
}

// Taxonomy dropdowns (at most three), using each taxonomy's public query var.
foreach ( array_slice( (array) wpbb_attr( $attributes, 'taxonomies', array() ), 0, 3 ) as $wpbb_taxonomy ) {
	$wpbb_tax = get_taxonomy( sanitize_key( $wpbb_taxonomy ) );
	if ( ! $wpbb_tax || ! $wpbb_tax->public || ! $wpbb_tax->query_var ) {
		continue;
	}
	$wpbb_terms = get_terms(
		array(
			'taxonomy'   => $wpbb_tax->name,
			'hide_empty' => true,
			'number'     => 100,
			'parent'     => $wpbb_tax->hierarchical ? 0 : '',
		)
	);
	if ( ! $wpbb_terms || is_wp_error( $wpbb_terms ) ) {
		continue;
	}
	$wpbb_current = isset( $_GET[ $wpbb_tax->query_var ] ) && is_string( $_GET[ $wpbb_tax->query_var ] ) ? sanitize_title( wp_unslash( $_GET[ $wpbb_tax->query_var ] ) ) : '';
	/* translators: %s: taxonomy name, e.g. Categories */
	$wpbb_options = '<option value="">' . esc_html( sprintf( __( 'All %s', 'brigade-blocks-addons' ), $wpbb_tax->labels->name ) ) . '</option>';
	foreach ( $wpbb_terms as $wpbb_term ) {
		$wpbb_options .= sprintf( '<option value="%1$s"%2$s>%3$s</option>', esc_attr( $wpbb_term->slug ), selected( $wpbb_current, $wpbb_term->slug, false ), esc_html( $wpbb_term->name ) );
	}
	$wpbb_filters .= sprintf(
		'<label class="screen-reader-text" for="%1$s-%2$s">%3$s</label><select class="wpbb-search__filter" id="%1$s-%2$s" name="%4$s" data-filter="tax" data-taxonomy="%2$s">%5$s</select>',
		esc_attr( $wpbb_id ),
		esc_attr( $wpbb_tax->name ),
		esc_html( $wpbb_tax->labels->singular_name ),
		esc_attr( $wpbb_tax->query_var ),
		wp_kses( $wpbb_options, wpbb_allowed_html() )
	);
}
// phpcs:enable WordPress.Security.NonceVerification.Recommended

$wpbb_live_attrs = '';
$wpbb_live_html  = '';
$wpbb_combobox   = '';
if ( $wpbb_live ) {
	$wpbb_live_attrs = sprintf(
		' data-endpoint="%1$s" data-count="%2$d" data-images="%3$s" data-types="%4$s" data-label-all="%5$s" data-label-none="%6$s" data-label-count="%7$s"',
		esc_url( rest_url( Search::NAMESPACE_V1 . '/search' ) ),
		max( 1, min( Search::MAX_RESULTS, (int) wpbb_attr( $attributes, 'liveCount', 6 ) ) ),
		( ! isset( $attributes['showImages'] ) || ! empty( $attributes['showImages'] ) ) ? '1' : '0',
		esc_attr( implode( ',', $wpbb_types ) ),
		esc_attr__( 'See all results', 'brigade-blocks-addons' ),
		esc_attr__( 'No results found.', 'brigade-blocks-addons' ),
		/* translators: %d: number of results */
		esc_attr__( '%d results available. Use the up and down arrow keys to browse.', 'brigade-blocks-addons' )
	);
	$wpbb_live_html  = sprintf( '<div class="wpbb-search__results" id="%1$s-results" role="listbox" aria-label="%2$s" hidden></div><div class="screen-reader-text" aria-live="polite" data-status></div>', esc_attr( $wpbb_id ), esc_attr__( 'Search suggestions', 'brigade-blocks-addons' ) );
	$wpbb_combobox   = sprintf( ' role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="%s-results"', esc_attr( $wpbb_id ) );
}

printf(
	'<div %1$s><form class="wpbb-search__form" role="search" method="get" action="%2$s"%3$s><div class="wpbb-search__field">%4$s<label class="screen-reader-text" for="%5$s">%6$s</label><input class="wpbb-search__input" type="search" id="%5$s" name="s" value="%7$s" placeholder="%8$s" autocomplete="off"%9$s /><button type="submit" class="wpbb-search__button"%10$s>%11$s</button></div>%12$s</form></div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => wpbb_classes( array( 'wpbb-search', 'is-shape-' . wpbb_enum( wpbb_attr( $attributes, 'shape' ), array( 'rounded', 'pill', 'square' ) ), $wpbb_filters ? 'has-filters' : '' ) ) ) ) ),
	esc_url( home_url( '/' ) ),
	wp_kses( $wpbb_live_attrs, wpbb_allowed_html() ),
	wp_kses( $wpbb_filters, wpbb_allowed_html() ),
	esc_attr( $wpbb_id ),
	esc_html__( 'Search for', 'brigade-blocks-addons' ),
	esc_attr( get_search_query() ),
	esc_attr( $wpbb_placeholder ),
	wp_kses( $wpbb_combobox, wpbb_allowed_html() ),
	$wpbb_icon_only ? ' aria-label="' . esc_attr( $wpbb_button ) . '"' : '',
	wp_kses( $wpbb_icon_only ? wpbb_icon( 'search', array( 'size' => 20 ) ) : esc_html( $wpbb_button ), wpbb_allowed_html() ),
	wp_kses( $wpbb_live_html, wpbb_allowed_html() )
);
