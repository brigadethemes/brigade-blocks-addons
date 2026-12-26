<?php
/**
 * Taxonomy Filter — server render: terms of a public taxonomy as chips, a list or a
 * dropdown. The dropdown is a GET form using the taxonomy's query var, so it works
 * without JavaScript; view.js submits it as soon as a term is picked.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_taxonomy = sanitize_key( wpbb_attr( $attributes, 'taxonomy', 'category' ) );
$wpbb_tax      = get_taxonomy( $wpbb_taxonomy );
$wpbb_preview  = defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' );

if ( ! $wpbb_tax || ! $wpbb_tax->public || ! $wpbb_tax->publicly_queryable ) {
	if ( $wpbb_preview ) {
		printf( '<div %s><p>%s</p></div>', wp_kses_data( get_block_wrapper_attributes() ), esc_html__( 'Choose a public taxonomy.', 'brigade-blocks-addons' ) );
	}
	return;
}

$wpbb_display = wpbb_enum( wpbb_attr( $attributes, 'display' ), array( 'chips', 'list', 'dropdown' ) );
$wpbb_include = array_slice( array_values( array_filter( array_map( 'absint', (array) wpbb_attr( $attributes, 'include', array() ) ) ) ), 0, 100 );
$wpbb_count   = ! empty( $attributes['showCount'] );

$wpbb_args = array(
	'taxonomy'   => $wpbb_taxonomy,
	'hide_empty' => ! isset( $attributes['hideEmpty'] ) || ! empty( $attributes['hideEmpty'] ),
	'number'     => max( 1, min( 100, (int) wpbb_attr( $attributes, 'number', 20 ) ) ),
	'orderby'    => 'count' === wpbb_attr( $attributes, 'orderBy' ) ? 'count' : 'name',
	'order'      => 'count' === wpbb_attr( $attributes, 'orderBy' ) ? 'DESC' : 'ASC',
);
if ( $wpbb_include ) {
	$wpbb_args['include'] = $wpbb_include;
	$wpbb_args['orderby'] = 'include';
} elseif ( ! empty( $attributes['parentOnly'] ) && $wpbb_tax->hierarchical ) {
	$wpbb_args['parent'] = 0;
}
$wpbb_terms = get_terms( $wpbb_args );
if ( is_wp_error( $wpbb_terms ) || ! $wpbb_terms ) {
	if ( $wpbb_preview ) {
		printf( '<div %s><p>%s</p></div>', wp_kses_data( get_block_wrapper_attributes() ), esc_html__( 'No terms found.', 'brigade-blocks-addons' ) );
	}
	return;
}

// The term being viewed, if this is its archive.
$wpbb_current = ( is_category() || is_tag() || is_tax() ) ? get_queried_object() : null;
$wpbb_current = ( $wpbb_current instanceof WP_Term && $wpbb_current->taxonomy === $wpbb_taxonomy ) ? $wpbb_current->term_id : 0;

// "All" goes to the archive of everything: the posts page, or the post type archive.
$wpbb_all_url = '';
if ( ! isset( $attributes['showAll'] ) || ! empty( $attributes['showAll'] ) ) {
	$wpbb_type = isset( $wpbb_tax->object_type[0] ) ? $wpbb_tax->object_type[0] : 'post';
	if ( 'post' === $wpbb_type ) {
		$wpbb_all_url = get_option( 'page_for_posts' ) ? get_permalink( (int) get_option( 'page_for_posts' ) ) : home_url( '/' );
	} else {
		$wpbb_archive = get_post_type_archive_link( $wpbb_type );
		$wpbb_all_url = $wpbb_archive ? $wpbb_archive : home_url( '/' );
	}
}
$wpbb_all_label = wpbb_attr( $attributes, 'allLabel' );
if ( '' === $wpbb_all_label ) {
	$wpbb_all_label = __( 'All', 'brigade-blocks-addons' );
}
$wpbb_label = wpbb_attr( $attributes, 'label' );
$wpbb_id    = wp_unique_id( 'wpbb-terms-' );

$wpbb_wrapper = get_block_wrapper_attributes( array( 'class' => 'wpbb-terms is-display-' . $wpbb_display ) );

if ( 'dropdown' === $wpbb_display ) {
	$wpbb_options = '';
	if ( $wpbb_all_url ) {
		$wpbb_options .= '<option value="">' . esc_html( $wpbb_all_label ) . '</option>';
	}
	foreach ( $wpbb_terms as $wpbb_term ) {
		$wpbb_options .= sprintf(
			'<option value="%1$s" data-url="%2$s"%3$s>%4$s%5$s</option>',
			esc_attr( $wpbb_term->slug ),
			esc_url( get_term_link( $wpbb_term ) ),
			selected( $wpbb_current, $wpbb_term->term_id, false ),
			esc_html( $wpbb_term->name ),
			$wpbb_count ? ' (' . esc_html( number_format_i18n( $wpbb_term->count ) ) . ')' : ''
		);
	}
	printf(
		'<div %1$s><form class="wpbb-terms__form" method="get" action="%2$s" data-all-url="%3$s"><label class="%4$s" for="%5$s">%6$s</label><select class="wpbb-terms__select" id="%5$s" name="%7$s">%8$s</select><button type="submit" class="wpbb-terms__go">%9$s</button></form></div>',
		wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
		esc_url( home_url( '/' ) ),
		esc_url( $wpbb_all_url ),
		'' !== $wpbb_label ? 'wpbb-terms__label' : 'screen-reader-text',
		esc_attr( $wpbb_id ),
		esc_html( '' !== $wpbb_label ? $wpbb_label : $wpbb_tax->labels->singular_name ),
		esc_attr( $wpbb_tax->query_var ? $wpbb_tax->query_var : $wpbb_taxonomy ),
		wp_kses( $wpbb_options, wpbb_allowed_html() ),
		esc_html__( 'Go', 'brigade-blocks-addons' )
	);
	return;
}

$wpbb_items = '';
if ( $wpbb_all_url ) {
	$wpbb_items .= sprintf( '<li><a class="wpbb-terms__link" href="%1$s"%2$s>%3$s</a></li>', esc_url( $wpbb_all_url ), $wpbb_current ? '' : ( ( is_home() || is_post_type_archive() ) ? ' aria-current="page"' : '' ), esc_html( $wpbb_all_label ) );
}
foreach ( $wpbb_terms as $wpbb_term ) {
	$wpbb_items .= sprintf(
		'<li><a class="wpbb-terms__link" href="%1$s"%2$s>%3$s%4$s</a></li>',
		esc_url( get_term_link( $wpbb_term ) ),
		$wpbb_current === $wpbb_term->term_id ? ' aria-current="page"' : '',
		esc_html( $wpbb_term->name ),
		$wpbb_count ? ' <span class="wpbb-terms__count">' . esc_html( number_format_i18n( $wpbb_term->count ) ) . '</span>' : ''
	);
}

printf(
	'<nav %1$s aria-label="%2$s">%3$s<ul class="wpbb-terms__list">%4$s</ul></nav>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	esc_attr( '' !== $wpbb_label ? $wpbb_label : $wpbb_tax->labels->name ),
	'' !== $wpbb_label ? '<p class="wpbb-terms__label">' . esc_html( $wpbb_label ) . '</p>' : '',
	wp_kses( $wpbb_items, wpbb_allowed_html() )
);
