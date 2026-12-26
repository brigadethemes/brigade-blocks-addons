<?php
/**
 * Product Search — server render. A GET form to WooCommerce's product search
 * (?s=…&post_type=product), optionally narrowed by a category (?product_cat=slug).
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_label       = wpbb_attr( $attributes, 'label' );
$wpbb_placeholder = wpbb_attr( $attributes, 'placeholder' );
$wpbb_button_text = wpbb_attr( $attributes, 'buttonText' );
$wpbb_icon_only   = 'text' !== wpbb_attr( $attributes, 'buttonStyle', 'icon' );
$wpbb_shape       = wpbb_enum( wpbb_attr( $attributes, 'shape' ), array( 'rounded', 'pill', 'square' ) );
$wpbb_id          = wp_unique_id( 'wpbb-product-search-' );

if ( '' === $wpbb_placeholder ) {
	$wpbb_placeholder = __( 'Search products…', 'brigade-blocks-addons' );
}
if ( '' === $wpbb_button_text ) {
	$wpbb_button_text = __( 'Search', 'brigade-blocks-addons' );
}

$wpbb_select = '';
if ( ! empty( $attributes['showCategories'] ) && taxonomy_exists( 'product_cat' ) ) {
	$wpbb_terms = get_terms(
		array(
			'taxonomy'   => 'product_cat',
			'hide_empty' => true,
			'parent'     => 0,
			'number'     => 50,
		)
	);
	// Leave out WooCommerce's "Uncategorized" catch-all.
	$wpbb_default = (int) get_option( 'default_product_cat', 0 );
	if ( is_array( $wpbb_terms ) ) {
		$wpbb_terms = array_filter(
			$wpbb_terms,
			static function ( $term ) use ( $wpbb_default ) {
				return $term->term_id !== $wpbb_default;
			}
		);
	}
	if ( $wpbb_terms && ! is_wp_error( $wpbb_terms ) ) {
		$wpbb_current = isset( $_GET['product_cat'] ) ? sanitize_title( wp_unslash( $_GET['product_cat'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only: preselects the category of the current search.
		$wpbb_options = '<option value="">' . esc_html__( 'All categories', 'brigade-blocks-addons' ) . '</option>';
		foreach ( $wpbb_terms as $wpbb_term ) {
			$wpbb_options .= sprintf( '<option value="%1$s"%2$s>%3$s</option>', esc_attr( $wpbb_term->slug ), selected( $wpbb_current, $wpbb_term->slug, false ), esc_html( $wpbb_term->name ) );
		}
		$wpbb_select = sprintf(
			'<label class="screen-reader-text" for="%1$s-cat">%2$s</label><select class="wpbb-product-search__cat" id="%1$s-cat" name="product_cat">%3$s</select>',
			esc_attr( $wpbb_id ),
			esc_html__( 'Category', 'brigade-blocks-addons' ),
			wp_kses( $wpbb_options, wpbb_allowed_html() )
		);
	}
}

printf(
	'<div %1$s><form class="wpbb-product-search__form" role="search" method="get" action="%2$s">%3$s<div class="wpbb-product-search__field">%4$s<input type="search" id="%5$s" name="s" value="%6$s" placeholder="%7$s" autocomplete="off"%8$s /><input type="hidden" name="post_type" value="product" /><button type="submit" class="wpbb-product-search__button"%9$s>%10$s</button></div></form></div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => wpbb_classes( array( 'wpbb-product-search', 'is-shape-' . $wpbb_shape, $wpbb_select ? 'has-categories' : '' ) ) ) ) ),
	esc_url( home_url( '/' ) ),
	'' !== $wpbb_label ? '<label class="wpbb-product-search__label" for="' . esc_attr( $wpbb_id ) . '">' . esc_html( $wpbb_label ) . '</label>' : '',
	wp_kses( $wpbb_select, wpbb_allowed_html() ),
	esc_attr( $wpbb_id ),
	esc_attr( get_search_query() ),
	esc_attr( $wpbb_placeholder ),
	'' === $wpbb_label ? ' aria-label="' . esc_attr__( 'Search products', 'brigade-blocks-addons' ) . '"' : '',
	$wpbb_icon_only ? ' aria-label="' . esc_attr( $wpbb_button_text ) . '"' : '',
	wp_kses( $wpbb_icon_only ? wpbb_icon( 'search', array( 'size' => 20 ) ) : esc_html( $wpbb_button_text ), wpbb_allowed_html() )
);
