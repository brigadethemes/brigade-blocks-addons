<?php
/**
 * Product Categories — server render (grid or carousel of category tiles).
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! taxonomy_exists( 'product_cat' ) ) {
	return;
}

$wpbb_layout   = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'grid', 'carousel' ) );
$wpbb_style    = wpbb_enum( wpbb_attr( $attributes, 'cardStyle' ), array( 'overlay', 'card' ) );
$wpbb_ratio    = wpbb_enum( wpbb_attr( $attributes, 'imageRatio' ), array( '1/1', '3/4', '4/3', '16/9' ) );
$wpbb_tag      = tag_escape( wpbb_enum( wpbb_attr( $attributes, 'titleTag' ), array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) ) );
$wpbb_order_by = wpbb_enum( wpbb_attr( $attributes, 'orderBy' ), array( 'menu_order', 'name', 'count' ) );
$wpbb_number   = max( 1, min( 24, (int) wpbb_attr( $attributes, 'number', 6 ) ) );
$wpbb_include  = array_slice( array_values( array_filter( array_map( 'absint', (array) wpbb_attr( $attributes, 'categories', array() ) ) ) ), 0, 100 );

$wpbb_args = array(
	'taxonomy'   => 'product_cat',
	'hide_empty' => ! isset( $attributes['hideEmpty'] ) || ! empty( $attributes['hideEmpty'] ),
	'number'     => $wpbb_number + 1, // One spare, in case "Uncategorized" is dropped below.
	// WooCommerce resolves 'menu_order' to its drag-and-drop category order,
	// including categories that were never reordered.
	'orderby'    => $wpbb_order_by,
	'order'      => 'count' === $wpbb_order_by ? 'DESC' : 'ASC',
);
if ( $wpbb_include ) {
	$wpbb_args['include'] = $wpbb_include;
	$wpbb_args['orderby'] = 'include';
} elseif ( ! isset( $attributes['parentOnly'] ) || ! empty( $attributes['parentOnly'] ) ) {
	$wpbb_args['parent'] = 0;
}

$wpbb_terms = get_terms( $wpbb_args );
if ( ! is_wp_error( $wpbb_terms ) ) {
	// Never show WooCommerce's "Uncategorized" catch-all unless picked explicitly.
	$wpbb_default = (int) get_option( 'default_product_cat', 0 );
	if ( ! $wpbb_include ) {
		$wpbb_terms = array_filter(
			$wpbb_terms,
			static function ( $term ) use ( $wpbb_default ) {
				return $term->term_id !== $wpbb_default;
			}
		);
	}
	$wpbb_terms = array_slice( $wpbb_terms, 0, $wpbb_number );
}
if ( is_wp_error( $wpbb_terms ) || ! $wpbb_terms ) {
	if ( defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' ) ) {
		printf( '<div %s><p class="wpbb-products__empty">%s</p></div>', wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-product-cats' ) ) ), esc_html__( 'No product categories found.', 'brigade-blocks-addons' ) );
	}
	return;
}

$wpbb_carousel = 'carousel' === $wpbb_layout;
$wpbb_extra    = array(
	'class' => wpbb_classes( array( 'wpbb-product-cats', 'is-layout-' . $wpbb_layout, 'is-style-' . $wpbb_style ) ),
	'style' => wpbb_style(
		array(
			'--wpbb-cols'      => (string) max( 1, min( 6, (int) wpbb_attr( $attributes, 'columns', 3 ) ) ),
			'--wpbb-cols-t'    => (string) max( 1, min( 4, (int) wpbb_attr( $attributes, 'columnsTablet', 3 ) ) ),
			'--wpbb-cols-m'    => (string) max( 1, min( 2, (int) wpbb_attr( $attributes, 'columnsMobile', 2 ) ) ),
			'--wpbb-cat-ratio' => $wpbb_ratio,
		)
	),
);
if ( $wpbb_carousel ) {
	$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, __( 'Product categories', 'brigade-blocks-addons' ) ) );
}

$wpbb_items = '';
foreach ( $wpbb_terms as $wpbb_term ) {
	$wpbb_thumb = (int) get_term_meta( $wpbb_term->term_id, 'thumbnail_id', true );
	$wpbb_image = $wpbb_thumb
		? wp_get_attachment_image( $wpbb_thumb, 'woocommerce_thumbnail', false, array( 'class' => 'wpbb-product-cat__img', 'alt' => '' ) )
		: '<span class="wpbb-product-cat__img is-placeholder" aria-hidden="true"></span>';

	$wpbb_meta = '';
	if ( ! isset( $attributes['showCount'] ) || ! empty( $attributes['showCount'] ) ) {
		/* translators: %s: number of products */
		$wpbb_meta .= '<span class="wpbb-product-cat__count">' . esc_html( sprintf( _n( '%s product', '%s products', $wpbb_term->count, 'brigade-blocks-addons' ), number_format_i18n( $wpbb_term->count ) ) ) . '</span>';
	}
	if ( ! empty( $attributes['showDescription'] ) && '' !== trim( $wpbb_term->description ) ) {
		$wpbb_meta .= '<p class="wpbb-product-cat__desc">' . esc_html( wp_trim_words( wp_strip_all_tags( $wpbb_term->description ), 16 ) ) . '</p>';
	}

	$wpbb_items .= sprintf(
		'<a class="wpbb-product-cat" href="%1$s"><span class="wpbb-product-cat__media">%2$s<span class="wpbb-product-cat__overlay"></span></span><span class="wpbb-product-cat__body"><%3$s class="wpbb-product-cat__title">%4$s</%3$s>%5$s</span></a>',
		esc_url( get_term_link( $wpbb_term ) ),
		wp_kses( $wpbb_image, wpbb_allowed_html() ),
		$wpbb_tag,
		esc_html( $wpbb_term->name ),
		wp_kses( $wpbb_meta, wpbb_allowed_html() )
	);
}

printf(
	'<div %1$s><div class="wpbb-product-cats__items"%2$s>%3$s</div>%4$s</div>',
	wp_kses_data( get_block_wrapper_attributes( $wpbb_extra ) ),
	$wpbb_carousel ? ' tabindex="0" data-wpbb-track' : '',
	wp_kses( $wpbb_items, wpbb_allowed_html() ),
	wp_kses( $wpbb_carousel ? wpbb_carousel_controls( $attributes ) : '', wpbb_allowed_html() )
);
