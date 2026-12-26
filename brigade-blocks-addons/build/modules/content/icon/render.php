<?php
/**
 * Icon — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_badge = wpbb_badge( $attributes );
if ( '' === $wpbb_badge ) {
	return;
}

$wpbb_justify = wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'left', 'center', 'right' ) );
$wpbb_label   = wpbb_attr( $attributes, 'label' );
$wpbb_link    = wpbb_link_attrs( wpbb_attr( $attributes, 'url' ), ! empty( $attributes['newTab'] ), ! empty( $attributes['nofollow'] ) );

$wpbb_wrapper = get_block_wrapper_attributes(
	array( 'class' => wpbb_classes( array( 'wpbb-icon-block', 'is-justify-' . $wpbb_justify ) ) )
);

$wpbb_label_html = '' !== $wpbb_label ? '<span class="wpbb-sr-only">' . esc_html( $wpbb_label ) . '</span>' : '';

if ( '' !== $wpbb_link ) {
	$wpbb_inner = '<a class="wpbb-icon-block__link"' . $wpbb_link . '>' . $wpbb_badge . $wpbb_label_html . '</a>';
} else {
	$wpbb_inner = $wpbb_badge . $wpbb_label_html;
}

printf(
	'<div %1$s>%2$s</div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	wp_kses( $wpbb_inner, wpbb_allowed_html() )
);
