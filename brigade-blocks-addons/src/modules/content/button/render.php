<?php
/**
 * Button — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_text = wp_kses(
	wpbb_attr( $attributes, 'text' ),
	array(
		'strong' => array(),
		'em'     => array(),
	)
);
if ( '' === trim( wp_strip_all_tags( $wpbb_text ) ) ) {
	return;
}

$wpbb_variant  = wpbb_enum( wpbb_attr( $attributes, 'variant' ), array( 'primary', 'dark', 'outline', 'text' ) );
$wpbb_size     = wpbb_enum( wpbb_attr( $attributes, 'size' ), array( 'md', 'sm', 'lg' ) );
$wpbb_justify  = wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'left', 'center', 'right' ) );
$wpbb_position = wpbb_enum( wpbb_attr( $attributes, 'iconPosition' ), array( 'after', 'before' ) );
$wpbb_new_tab  = ! empty( $attributes['newTab'] );
$wpbb_icon     = wpbb_icon( wpbb_attr( $attributes, 'icon' ), array( 'size' => 18 ) );
$wpbb_link     = wpbb_link_attrs( wpbb_attr( $attributes, 'url' ), $wpbb_new_tab, ! empty( $attributes['nofollow'] ) );
$wpbb_tag      = '' !== $wpbb_link ? 'a' : 'span';

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-button',
				'is-justify-' . $wpbb_justify,
				'is-full-width' => ! empty( $attributes['fullWidth'] ),
			)
		),
	)
);

$wpbb_inner = ( 'before' === $wpbb_position ? $wpbb_icon : '' )
	. '<span class="wpbb-button__text">' . $wpbb_text . '</span>'
	. ( 'after' === $wpbb_position ? $wpbb_icon : '' );

if ( $wpbb_new_tab && 'a' === $wpbb_tag ) {
	$wpbb_inner .= '<span class="wpbb-sr-only">' . esc_html__( '(opens in a new tab)', 'brigade-blocks-addons' ) . '</span>';
}

printf(
	'<div %1$s><%2$s class="%3$s"%4$s>%5$s</%2$s></div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	tag_escape( $wpbb_tag ),
	esc_attr( wpbb_classes( array( 'wpbb-button__link', 'is-style-' . $wpbb_variant, 'is-size-' . $wpbb_size ) ) ),
	wp_kses( $wpbb_link, wpbb_allowed_html() ),
	wp_kses( $wpbb_inner, wpbb_allowed_html() )
);
