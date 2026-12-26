<?php
/**
 * Toggle Panel — server render. The first panel is visible; the second starts hidden.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var string    $content    Rendered inner blocks.
 * @var \WP_Block $block      Block instance.
 */

use function WPBB\Modules\Interactive\panel_id;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( empty( $block->context['wpbb/parentId'] ) ) {
	return;
}

$wpbb_index = isset( $block->context['wpbb/index'] ) ? (int) $block->context['wpbb/index'] : 0;

$wpbb_wrapper = get_block_wrapper_attributes( array( 'class' => 'wpbb-toggle__panel' ) );
$wpbb_wrapper = preg_replace( '/\s*\bid="[^"]*"/', '', $wpbb_wrapper );

printf(
	'<div %1$s id="%2$s"%3$s>%4$s</div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	esc_attr( panel_id( $block->context['wpbb/parentId'], $wpbb_index, $attributes ) ),
	0 === $wpbb_index ? '' : ' hidden="until-found"',
	wp_kses( $content, wpbb_allowed_html() )
);
