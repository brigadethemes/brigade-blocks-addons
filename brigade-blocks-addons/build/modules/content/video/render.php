<?php
/**
 * Video — server render.
 *
 * YouTube/Vimeo render as a poster link (the "facade") that view.js swaps for the player
 * iframe on click; without JavaScript the link simply opens the video on its own site.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_url   = esc_url_raw( wpbb_attr( $attributes, 'url' ) );
$wpbb_video = wpbb_parse_video_url( $wpbb_url );
if ( '' === $wpbb_url || '' === $wpbb_video['provider'] ) {
	return;
}

$wpbb_autoplay = ! empty( $attributes['autoplay'] );
$wpbb_muted    = $wpbb_autoplay || ! empty( $attributes['muted'] );
$wpbb_loop     = ! empty( $attributes['loop'] );
$wpbb_controls = ! isset( $attributes['controls'] ) || ! empty( $attributes['controls'] );
$wpbb_facade   = ( ! isset( $attributes['facade'] ) || ! empty( $attributes['facade'] ) ) && ! $wpbb_autoplay;
$wpbb_ratio    = wpbb_enum( wpbb_attr( $attributes, 'aspectRatio' ), array( '16/9', '4/3', '1/1', '9/16', '21/9' ) );
$wpbb_title    = wpbb_attr( $attributes, 'title', __( 'Video', 'brigade-blocks-addons' ) );
$wpbb_rounded  = ! isset( $attributes['rounded'] ) || ! empty( $attributes['rounded'] );

// Poster: chosen image, else the YouTube thumbnail.
$wpbb_poster_id  = absint( wpbb_attr( $attributes, 'posterId', 0 ) );
$wpbb_poster_url = $wpbb_poster_id ? wp_get_attachment_image_url( $wpbb_poster_id, 'large' ) : '';
if ( ! $wpbb_poster_url ) {
	$wpbb_poster_url = esc_url_raw( wpbb_attr( $attributes, 'poster' ) );
}
if ( ! $wpbb_poster_url && 'youtube' === $wpbb_video['provider'] ) {
	$wpbb_poster_url = 'https://i.ytimg.com/vi/' . rawurlencode( $wpbb_video['id'] ) . '/hqdefault.jpg';
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-video',
				'is-provider-' . $wpbb_video['provider'],
				'is-rounded' => $wpbb_rounded,
			)
		),
	)
);

$wpbb_frame_style = wpbb_style( array( 'aspect-ratio' => $wpbb_ratio ) );

if ( 'file' === $wpbb_video['provider'] ) {
	$wpbb_player = sprintf(
		'<video src="%1$s"%2$s preload="metadata" playsinline%3$s%4$s%5$s%6$s aria-label="%7$s"></video>',
		esc_url( $wpbb_url ),
		$wpbb_poster_url ? ' poster="' . esc_url( $wpbb_poster_url ) . '"' : '',
		$wpbb_controls ? ' controls' : '',
		$wpbb_autoplay ? ' autoplay' : '',
		$wpbb_muted ? ' muted' : '',
		$wpbb_loop ? ' loop' : '',
		esc_attr( $wpbb_title )
	);
} else {
	if ( 'youtube' === $wpbb_video['provider'] ) {
		$wpbb_args  = array(
			'rel'            => 0,
			'modestbranding' => 1,
			'playsinline'    => 1,
			'autoplay'       => ( $wpbb_facade || $wpbb_autoplay ) ? 1 : 0,
			'mute'           => $wpbb_muted ? 1 : 0,
			'controls'       => $wpbb_controls ? 1 : 0,
		);
		if ( $wpbb_loop ) {
			$wpbb_args['loop']     = 1;
			$wpbb_args['playlist'] = $wpbb_video['id'];
		}
		$wpbb_embed = add_query_arg( $wpbb_args, 'https://www.youtube-nocookie.com/embed/' . rawurlencode( $wpbb_video['id'] ) );
	} else {
		$wpbb_args  = array(
			'dnt'      => 1,
			'autoplay' => ( $wpbb_facade || $wpbb_autoplay ) ? 1 : 0,
			'muted'    => $wpbb_muted ? 1 : 0,
			'loop'     => $wpbb_loop ? 1 : 0,
			'controls' => $wpbb_controls ? 1 : 0,
		);
		$wpbb_embed = add_query_arg( $wpbb_args, 'https://player.vimeo.com/video/' . rawurlencode( $wpbb_video['id'] ) );
	}

	$wpbb_allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';

	if ( $wpbb_facade ) {
		$wpbb_player = sprintf(
			'<a class="wpbb-video__facade" href="%1$s" data-embed="%2$s" data-title="%3$s" data-allow="%4$s" target="_blank" rel="noopener">%5$s<span class="wpbb-video__play">%6$s</span><span class="wpbb-sr-only">%7$s</span></a>',
			esc_url( $wpbb_url ),
			esc_url( $wpbb_embed ),
			esc_attr( $wpbb_title ),
			esc_attr( $wpbb_allow ),
			$wpbb_poster_url ? '<img src="' . esc_url( $wpbb_poster_url ) . '" alt="" loading="lazy" decoding="async" />' : '',
			wpbb_icon( 'play-circle', array( 'size' => 30 ) ),
			/* translators: %s: video title */
			esc_html( sprintf( __( 'Play video: %s', 'brigade-blocks-addons' ), $wpbb_title ) )
		);
	} else {
		$wpbb_player = sprintf(
			'<iframe src="%1$s" title="%2$s" allow="%3$s" allowfullscreen loading="lazy"></iframe>',
			esc_url( $wpbb_embed ),
			esc_attr( $wpbb_title ),
			esc_attr( $wpbb_allow )
		);
	}
}

printf(
	'<figure %1$s><div class="wpbb-video__frame" style="%2$s">%3$s</div></figure>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	esc_attr( $wpbb_frame_style ),
	wp_kses( $wpbb_player, wpbb_allowed_html() )
);
