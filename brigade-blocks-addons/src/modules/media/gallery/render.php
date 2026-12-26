<?php
/**
 * Gallery — server render (grid, masonry, carousel, slider; optional lightbox and
 * tag filter). Loads the shared carousel only for carousel/slider layouts and the
 * shared lightbox only when images open in it.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_items = array();
foreach ( array_slice( isset( $attributes['images'] ) && is_array( $attributes['images'] ) ? $attributes['images'] : array(), 0, 200 ) as $wpbb_raw ) {
	if ( ! is_array( $wpbb_raw ) ) {
		continue;
	}
	$wpbb_item = array(
		'id'      => isset( $wpbb_raw['id'] ) ? absint( $wpbb_raw['id'] ) : 0,
		'url'     => isset( $wpbb_raw['url'] ) ? esc_url_raw( (string) $wpbb_raw['url'] ) : '',
		'alt'     => isset( $wpbb_raw['alt'] ) ? sanitize_text_field( (string) $wpbb_raw['alt'] ) : '',
		'caption' => isset( $wpbb_raw['caption'] ) ? wp_kses( (string) $wpbb_raw['caption'], array( 'strong' => array(), 'em' => array(), 'br' => array() ) ) : '',
		'tags'    => array(),
	);
	if ( ! $wpbb_item['id'] && ! $wpbb_item['url'] ) {
		continue;
	}
	if ( ! empty( $wpbb_raw['tags'] ) ) {
		foreach ( explode( ',', (string) $wpbb_raw['tags'] ) as $wpbb_tag ) {
			$wpbb_tag  = sanitize_text_field( $wpbb_tag );
			$wpbb_slug = sanitize_title( $wpbb_tag );
			if ( '' !== $wpbb_slug ) {
				$wpbb_item['tags'][ $wpbb_slug ] = $wpbb_tag;
			}
		}
	}
	$wpbb_items[] = $wpbb_item;
}
if ( ! $wpbb_items ) {
	return;
}

$wpbb_layout   = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'grid', 'masonry', 'carousel', 'slider' ) );
$wpbb_slides   = in_array( $wpbb_layout, array( 'carousel', 'slider' ), true );
$wpbb_link     = wpbb_enum( wpbb_attr( $attributes, 'linkTo' ), array( 'lightbox', 'file', 'none' ) );
$wpbb_captions = wpbb_enum( wpbb_attr( $attributes, 'captions' ), array( 'none', 'below', 'overlay' ) );
$wpbb_hover    = wpbb_enum( wpbb_attr( $attributes, 'hover' ), array( 'zoom', 'none', 'lift', 'grayscale' ) );
$wpbb_ratio    = 'masonry' === $wpbb_layout ? 'auto' : wpbb_enum( wpbb_attr( $attributes, 'imageRatio' ), array( '4/3', 'auto', '1/1', '3/2', '16/9', '3/4' ) );
$wpbb_size     = sanitize_key( wpbb_attr( $attributes, 'sizeSlug', 'large' ) );
$wpbb_cols     = 'slider' === $wpbb_layout ? 1 : max( 1, min( 8, (int) wpbb_attr( $attributes, 'columns', 3 ) ) );
$wpbb_cols_t   = 'slider' === $wpbb_layout ? 1 : max( 1, min( 6, (int) wpbb_attr( $attributes, 'columnsTablet', 2 ) ) );
$wpbb_cols_m   = 'slider' === $wpbb_layout ? 1 : max( 1, min( 4, (int) wpbb_attr( $attributes, 'columnsMobile', 1 ) ) );
$wpbb_gap      = max( 0, min( 80, (int) wpbb_attr( $attributes, 'gap', 16 ) ) );

// Filter bar: every distinct tag, in order of first use. Not offered for carousels.
$wpbb_tags = array();
if ( ! empty( $attributes['filter'] ) && ! $wpbb_slides ) {
	foreach ( $wpbb_items as $wpbb_item ) {
		$wpbb_tags += $wpbb_item['tags'];
	}
}

$wpbb_extra = array(
	'class' => wpbb_classes(
		array(
			'wpbb-gallery',
			'is-layout-' . $wpbb_layout,
			'has-hover-' . $wpbb_hover,
			'has-captions-' . $wpbb_captions,
		)
	),
	'style' => wpbb_style(
		array(
			'--wpbb-cols'          => (string) $wpbb_cols,
			'--wpbb-cols-t'        => (string) $wpbb_cols_t,
			'--wpbb-cols-m'        => (string) $wpbb_cols_m,
			'--wpbb-gallery-gap'   => $wpbb_gap . 'px',
			'--wpbb-gallery-ratio' => 'auto' === $wpbb_ratio ? '' : $wpbb_ratio,
		)
	),
);
if ( 'lightbox' === $wpbb_link ) {
	wpbb_lightbox_enqueue();
	$wpbb_extra['data-wpbb-lightbox-group'] = '';
}
if ( $wpbb_tags ) {
	$wpbb_extra['data-wpbb-gallery-filter'] = '';
	/* translators: %d: number of images shown after filtering (announced to screen readers). */
	$wpbb_extra['data-showing'] = __( 'Showing %d images.', 'brigade-blocks-addons' );
}
if ( $wpbb_slides ) {
	$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, __( 'Gallery', 'brigade-blocks-addons' ) ) );
}

$wpbb_total = count( $wpbb_items );
$wpbb_html  = '';
foreach ( $wpbb_items as $wpbb_i => $wpbb_item ) {
	$wpbb_img = wpbb_image(
		array(
			'id'       => $wpbb_item['id'],
			'url'      => $wpbb_item['url'],
			'alt'      => $wpbb_item['alt'],
			'sizeSlug' => $wpbb_size,
		),
		array( 'class' => 'wpbb-gallery__img' )
	);
	if ( '' === $wpbb_img ) {
		continue;
	}
	$wpbb_media = '<span class="wpbb-gallery__media">' . $wpbb_img . '</span>';

	if ( 'none' !== $wpbb_link ) {
		$wpbb_full = $wpbb_item['id'] ? wp_get_attachment_image_url( $wpbb_item['id'], 'full' ) : '';
		$wpbb_full = $wpbb_full ? $wpbb_full : $wpbb_item['url'];
		$wpbb_attr = ' href="' . esc_url( $wpbb_full ) . '"';
		if ( 'lightbox' === $wpbb_link ) {
			$wpbb_attr .= ' data-wpbb-lightbox data-caption="' . esc_attr( wp_strip_all_tags( $wpbb_item['caption'] ) ) . '"';
		}
		if ( '' === $wpbb_item['alt'] ) {
			/* translators: 1: image number, 2: number of images */
			$wpbb_attr .= ' aria-label="' . esc_attr( sprintf( __( 'Image %1$d of %2$d', 'brigade-blocks-addons' ), $wpbb_i + 1, $wpbb_total ) ) . '"';
		}
		$wpbb_media = '<a class="wpbb-gallery__link"' . $wpbb_attr . '>' . $wpbb_media . '</a>';
	}

	$wpbb_caption = 'none' !== $wpbb_captions && '' !== $wpbb_item['caption']
		? '<figcaption class="wpbb-gallery__caption">' . $wpbb_item['caption'] . '</figcaption>'
		: '';

	$wpbb_html .= sprintf(
		'<figure class="wpbb-gallery__item"%1$s>%2$s%3$s</figure>',
		$wpbb_item['tags'] ? ' data-tags="' . esc_attr( implode( ' ', array_keys( $wpbb_item['tags'] ) ) ) . '"' : '',
		wp_kses( $wpbb_media, wpbb_allowed_html() ),
		wp_kses( $wpbb_caption, wpbb_allowed_html() )
	);
}

$wpbb_filter_html = '';
if ( $wpbb_tags ) {
	$wpbb_all          = wpbb_attr( $attributes, 'filterAllLabel', __( 'All', 'brigade-blocks-addons' ) );
	$wpbb_filter_html  = '<div class="wpbb-gallery__filter" role="group" aria-label="' . esc_attr__( 'Filter images', 'brigade-blocks-addons' ) . '">';
	$wpbb_filter_html .= '<button type="button" class="wpbb-gallery__filter-btn is-active" data-filter="" aria-pressed="true">' . esc_html( $wpbb_all ) . '</button>';
	foreach ( $wpbb_tags as $wpbb_slug => $wpbb_label ) {
		$wpbb_filter_html .= '<button type="button" class="wpbb-gallery__filter-btn" data-filter="' . esc_attr( $wpbb_slug ) . '" aria-pressed="false">' . esc_html( $wpbb_label ) . '</button>';
	}
	$wpbb_filter_html .= '</div>';
}

printf(
	'<div %1$s>%2$s<div class="wpbb-gallery__items"%3$s>%4$s</div>%5$s%6$s</div>',
	wp_kses_data( get_block_wrapper_attributes( $wpbb_extra ) ),
	wp_kses( $wpbb_filter_html, wpbb_allowed_html() ),
	$wpbb_slides ? ' tabindex="0" data-wpbb-track' : '',
	wp_kses( $wpbb_html, wpbb_allowed_html() ),
	wp_kses( $wpbb_slides ? wpbb_carousel_controls( $attributes ) : '', wpbb_allowed_html() ),
	$wpbb_tags ? '<p class="wpbb-sr-only" role="status" aria-live="polite"></p>' : ''
);
