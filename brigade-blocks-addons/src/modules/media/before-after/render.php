<?php
/**
 * Before / After — server render. Both images are stacked; the "after" image is
 * clipped at the divider position (a CSS custom property). A native range input is
 * the control, so keyboard and screen-reader users can move the divider too.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_size   = sanitize_key( wpbb_attr( $attributes, 'sizeSlug', 'large' ) );
$wpbb_before = wpbb_image(
	array(
		'id'       => wpbb_attr( $attributes, 'beforeId', 0 ),
		'url'      => wpbb_attr( $attributes, 'beforeUrl' ),
		'alt'      => wpbb_attr( $attributes, 'beforeAlt' ),
		'sizeSlug' => $wpbb_size,
	),
	array( 'class' => 'wpbb-ba__img is-before' )
);
$wpbb_after  = wpbb_image(
	array(
		'id'       => wpbb_attr( $attributes, 'afterId', 0 ),
		'url'      => wpbb_attr( $attributes, 'afterUrl' ),
		'alt'      => wpbb_attr( $attributes, 'afterAlt' ),
		'sizeSlug' => $wpbb_size,
	),
	array( 'class' => 'wpbb-ba__img is-after' )
);
if ( '' === $wpbb_before || '' === $wpbb_after ) {
	return;
}

$wpbb_vertical     = 'vertical' === wpbb_attr( $attributes, 'orientation' );
$wpbb_start        = max( 0, min( 100, (int) wpbb_attr( $attributes, 'start', 50 ) ) );
$wpbb_ratio        = wpbb_enum( wpbb_attr( $attributes, 'aspectRatio' ), array( 'auto', '1/1', '4/3', '3/2', '16/9', '3/4' ) );
$wpbb_before_label = wpbb_attr( $attributes, 'beforeLabel', __( 'Before', 'brigade-blocks-addons' ) );
$wpbb_after_label  = wpbb_attr( $attributes, 'afterLabel', __( 'After', 'brigade-blocks-addons' ) );
$wpbb_labels       = ! isset( $attributes['showLabels'] ) || ! empty( $attributes['showLabels'] );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class'            => wpbb_classes(
			array(
				'wpbb-ba',
				$wpbb_vertical ? 'is-vertical' : 'is-horizontal',
				'has-ratio' => 'auto' !== $wpbb_ratio,
			)
		),
		'style'            => wpbb_style(
			array(
				'--wpbb-ba-pos'   => $wpbb_start . '%',
				'--wpbb-ba-ratio' => 'auto' !== $wpbb_ratio ? $wpbb_ratio : '',
			)
		),
		'data-wpbb-ba'     => '',
		'data-follow'      => ! empty( $attributes['followPointer'] ) ? '1' : '0',
		'data-orientation' => $wpbb_vertical ? 'vertical' : 'horizontal',
	)
);

/* translators: 1: "before" label, 2: "after" label */
$wpbb_range_label = sprintf( __( 'Comparison slider: %1$s and %2$s images', 'brigade-blocks-addons' ), $wpbb_before_label, $wpbb_after_label );

printf(
	'<div %1$s><div class="wpbb-ba__frame">%2$s<div class="wpbb-ba__after">%3$s</div>%4$s<input class="wpbb-ba__range" type="range" min="0" max="100" step="1" value="%5$d" aria-label="%6$s"%7$s><span class="wpbb-ba__handle" aria-hidden="true"><span class="wpbb-ba__knob"></span></span></div></div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	wp_kses( $wpbb_before, wpbb_allowed_html() ),
	wp_kses( $wpbb_after, wpbb_allowed_html() ),
	$wpbb_labels ? '<span class="wpbb-ba__label is-before" aria-hidden="true">' . esc_html( $wpbb_before_label ) . '</span><span class="wpbb-ba__label is-after" aria-hidden="true">' . esc_html( $wpbb_after_label ) . '</span>' : '',
	(int) $wpbb_start,
	esc_attr( $wpbb_range_label ),
	$wpbb_vertical ? ' aria-orientation="vertical"' : ''
);
