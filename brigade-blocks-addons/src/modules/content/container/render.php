<?php
/**
 * Container — server render. Styling (layout values, background, overlay, border,
 * spacing…) is added by the style system on the wrapper; this template outputs the
 * element, its layout class and, for boxed content, the inner wrapper.
 *
 * Containers saved before layout types existed have no `layoutType` and keep rendering
 * in normal flow, exactly as before.
 *
 * @package WPBB
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered inner blocks.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_tag     = wpbb_enum( wpbb_attr( $attributes, 'tagName' ), array( 'div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav' ) );
$wpbb_layout  = wpbb_attr( $attributes, 'layoutType' );
$wpbb_boxed   = 'boxed' === wpbb_attr( $attributes, 'contentWidth' );
$wpbb_classes = array( 'wpbb-container' );
$wpbb_content = $content;
if ( in_array( $wpbb_layout, array( 'flex', 'grid' ), true ) ) {
	$wpbb_classes[] = 'wpbb-container--' . $wpbb_layout;
}
if ( $wpbb_boxed ) {
	$wpbb_classes[] = 'wpbb-container--boxed';
	$wpbb_content   = '<div class="wpbb-container__inner">' . $content . '</div>';
}

printf(
	'<%1$s %2$s>%3$s</%1$s>',
	tag_escape( $wpbb_tag ),
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => implode( ' ', $wpbb_classes ) ) ) ),
	wp_kses( $wpbb_content, wpbb_allowed_html() )
);
