<?php
/**
 * Video Gallery — server render. Each video is a poster that links to the video; the
 * shared lightbox (or, for "inline", view.js) swaps in the player only on click, so
 * no player or tracking code loads with the page.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_videos = array();
foreach ( array_slice( isset( $attributes['videos'] ) && is_array( $attributes['videos'] ) ? $attributes['videos'] : array(), 0, 60 ) as $wpbb_raw ) {
	if ( ! is_array( $wpbb_raw ) || empty( $wpbb_raw['url'] ) ) {
		continue;
	}
	$wpbb_url   = esc_url_raw( (string) $wpbb_raw['url'] );
	$wpbb_video = wpbb_parse_video_url( $wpbb_url );
	if ( '' === $wpbb_video['provider'] ) {
		continue;
	}
	$wpbb_poster_id = isset( $wpbb_raw['posterId'] ) ? absint( $wpbb_raw['posterId'] ) : 0;
	$wpbb_poster    = $wpbb_poster_id ? wp_get_attachment_image_url( $wpbb_poster_id, 'large' ) : '';
	if ( ! $wpbb_poster && ! empty( $wpbb_raw['poster'] ) ) {
		$wpbb_poster = esc_url_raw( (string) $wpbb_raw['poster'] );
	}
	if ( ! $wpbb_poster && 'youtube' === $wpbb_video['provider'] ) {
		$wpbb_poster = 'https://i.ytimg.com/vi/' . rawurlencode( $wpbb_video['id'] ) . '/hqdefault.jpg';
	}
	$wpbb_videos[] = array(
		'url'      => $wpbb_url,
		'provider' => $wpbb_video['provider'],
		'id'       => $wpbb_video['id'],
		'title'    => isset( $wpbb_raw['title'] ) ? sanitize_text_field( (string) $wpbb_raw['title'] ) : '',
		'poster'   => $wpbb_poster,
	);
}
if ( ! $wpbb_videos ) {
	return;
}

$wpbb_layout  = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'grid', 'carousel' ) );
$wpbb_slides  = 'carousel' === $wpbb_layout;
$wpbb_inline  = 'inline' === wpbb_attr( $attributes, 'playIn' );
$wpbb_ratio   = wpbb_enum( wpbb_attr( $attributes, 'aspectRatio' ), array( '16/9', '4/3', '1/1', '9/16' ) );
$wpbb_titles  = ! isset( $attributes['showTitles'] ) || ! empty( $attributes['showTitles'] );
$wpbb_extra   = array(
	'class' => wpbb_classes( array( 'wpbb-vgallery', 'is-layout-' . $wpbb_layout ) ),
	'style' => wpbb_style(
		array(
			'--wpbb-cols'          => (string) max( 1, min( 6, (int) wpbb_attr( $attributes, 'columns', 3 ) ) ),
			'--wpbb-cols-t'        => (string) max( 1, min( 4, (int) wpbb_attr( $attributes, 'columnsTablet', 2 ) ) ),
			'--wpbb-cols-m'        => (string) max( 1, min( 3, (int) wpbb_attr( $attributes, 'columnsMobile', 1 ) ) ),
			'--wpbb-gallery-gap'   => max( 0, min( 80, (int) wpbb_attr( $attributes, 'gap', 24 ) ) ) . 'px',
			'--wpbb-gallery-ratio' => $wpbb_ratio,
		)
	),
);
if ( ! $wpbb_inline ) {
	wpbb_lightbox_enqueue();
	$wpbb_extra['data-wpbb-lightbox-group'] = '';
}
if ( $wpbb_slides ) {
	$wpbb_extra = array_merge( $wpbb_extra, wpbb_carousel_attrs( $attributes, __( 'Videos', 'brigade-blocks-addons' ) ) );
}

$wpbb_items = '';
foreach ( $wpbb_videos as $wpbb_i => $wpbb_v ) {
	$wpbb_type = 'file' === $wpbb_v['provider'] ? 'video' : $wpbb_v['provider'];
	$wpbb_src  = 'file' === $wpbb_v['provider'] ? $wpbb_v['url'] : $wpbb_v['id'];
	// Without JavaScript the link opens the video on its own site.
	$wpbb_href = 'youtube' === $wpbb_v['provider'] ? 'https://www.youtube.com/watch?v=' . rawurlencode( $wpbb_v['id'] )
		: ( 'vimeo' === $wpbb_v['provider'] ? 'https://vimeo.com/' . rawurlencode( $wpbb_v['id'] ) : $wpbb_v['url'] );
	$wpbb_name = '' !== $wpbb_v['title']
		? $wpbb_v['title']
		/* translators: %d: video number */
		: sprintf( __( 'Video %d', 'brigade-blocks-addons' ), $wpbb_i + 1 );

	$wpbb_poster_html = $wpbb_v['poster']
		? '<img class="wpbb-vgallery__poster" src="' . esc_url( $wpbb_v['poster'] ) . '" alt="" loading="lazy" decoding="async" />'
		: '';
	$wpbb_media = '<span class="wpbb-vgallery__media">' . $wpbb_poster_html . '<span class="wpbb-vgallery__play" aria-hidden="true"></span></span>';

	$wpbb_link = sprintf(
		'<a class="wpbb-vgallery__link" href="%1$s" data-type="%2$s" data-src="%3$s" data-caption="%4$s" aria-label="%5$s"%6$s>%7$s</a>',
		esc_url( $wpbb_href ),
		esc_attr( $wpbb_type ),
		esc_attr( $wpbb_src ),
		esc_attr( $wpbb_v['title'] ),
		/* translators: %s: video title */
		esc_attr( sprintf( __( 'Play video: %s', 'brigade-blocks-addons' ), $wpbb_name ) ),
		$wpbb_inline ? ' data-wpbb-inline-video' : ' data-wpbb-lightbox',
		wp_kses( $wpbb_media, wpbb_allowed_html() )
	);

	$wpbb_items .= '<figure class="wpbb-vgallery__item">' . $wpbb_link
		. ( $wpbb_titles && '' !== $wpbb_v['title'] ? '<figcaption class="wpbb-vgallery__title">' . esc_html( $wpbb_v['title'] ) . '</figcaption>' : '' )
		. '</figure>';
}

printf(
	'<div %1$s><div class="wpbb-vgallery__items"%2$s>%3$s</div>%4$s</div>',
	wp_kses_data( get_block_wrapper_attributes( $wpbb_extra ) ),
	$wpbb_slides ? ' tabindex="0" data-wpbb-track' : '',
	wp_kses( $wpbb_items, wpbb_allowed_html() ),
	wp_kses( $wpbb_slides ? wpbb_carousel_controls( $attributes ) : '', wpbb_allowed_html() )
);
