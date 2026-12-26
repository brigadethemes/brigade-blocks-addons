<?php
/**
 * Tab — server render of one tab panel. The tab button is rendered by tabs/render.php.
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

$wpbb_ctx = $block->context;
if ( empty( $wpbb_ctx['wpbb/parentId'] ) ) {
	return; // Not inside a Tabs block.
}

$wpbb_parent = $wpbb_ctx['wpbb/parentId'];
$wpbb_index  = isset( $wpbb_ctx['wpbb/index'] ) ? (int) $wpbb_ctx['wpbb/index'] : 0;
$wpbb_count  = isset( $wpbb_ctx['wpbb/count'] ) ? max( 1, (int) $wpbb_ctx['wpbb/count'] ) : 1;
// Clamp exactly like tabs/render.php so the open panel always matches the selected tab.
$wpbb_active = max( 0, min( $wpbb_count - 1, isset( $wpbb_ctx['wpbb/tabsDefault'] ) ? (int) $wpbb_ctx['wpbb/tabsDefault'] : 0 ) );

// The anchor becomes the panel id, so strip it from the generic wrapper attributes.
$wpbb_wrapper = get_block_wrapper_attributes( array( 'class' => 'wpbb-tabs__panel' ) );
$wpbb_wrapper = preg_replace( '/\s*\bid="[^"]*"/', '', $wpbb_wrapper );

printf(
	'<div %1$s role="tabpanel" id="%2$s" aria-labelledby="%3$s" tabindex="0"%4$s>%5$s</div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	esc_attr( panel_id( $wpbb_parent, $wpbb_index, $attributes ) ),
	esc_attr( $wpbb_parent . '-tab-' . $wpbb_index ),
	$wpbb_index === $wpbb_active ? '' : ' hidden="until-found"',
	wp_kses( $content, wpbb_allowed_html() )
);
