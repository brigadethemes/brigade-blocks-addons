<?php
/**
 * Accordion Item — server render as a native <details> element.
 *
 * "Only one open" uses the HTML `name` attribute (exclusive accordions), so no JavaScript
 * is needed; browsers without support simply allow several open items.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var string    $content    Rendered inner blocks.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_title = wp_kses(
	wpbb_attr( $attributes, 'title' ),
	array(
		'strong' => array(),
		'em'     => array(),
	)
);
if ( '' === trim( wp_strip_all_tags( $wpbb_title ) ) ) {
	return;
}

$wpbb_ctx   = $block->context;
$wpbb_tag   = wpbb_enum( isset( $wpbb_ctx['wpbb/accordionTitleTag'] ) ? $wpbb_ctx['wpbb/accordionTitleTag'] : 'h3', array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) );
$wpbb_index = isset( $wpbb_ctx['wpbb/index'] ) ? (int) $wpbb_ctx['wpbb/index'] : -1;
$wpbb_open  = ! empty( $attributes['open'] ) || ( 0 === $wpbb_index && ( ! isset( $wpbb_ctx['wpbb/accordionFirstOpen'] ) || ! empty( $wpbb_ctx['wpbb/accordionFirstOpen'] ) ) );
$wpbb_name  = ( ! isset( $wpbb_ctx['wpbb/accordionExclusive'] ) || ! empty( $wpbb_ctx['wpbb/accordionExclusive'] ) ) && ! empty( $wpbb_ctx['wpbb/parentId'] )
	? $wpbb_ctx['wpbb/parentId']
	: '';

$wpbb_wrapper = get_block_wrapper_attributes( array( 'class' => 'wpbb-accordion__item' ) );

printf(
	'<details %1$s%2$s%3$s><summary class="wpbb-accordion__header"><%4$s class="wpbb-accordion__title">%5$s</%4$s><span class="wpbb-accordion__icon" aria-hidden="true"></span></summary><div class="wpbb-accordion__content">%6$s</div></details>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	'' !== $wpbb_name ? ' name="' . esc_attr( $wpbb_name ) . '"' : '',
	$wpbb_open ? ' open' : '',
	tag_escape( $wpbb_tag ),
	wp_kses( $wpbb_title, wpbb_allowed_html() ),
	wp_kses( $content, wpbb_allowed_html() )
);
