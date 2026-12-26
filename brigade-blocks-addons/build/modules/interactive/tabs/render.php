<?php
/**
 * Tabs — server render.
 *
 * The tab list is built here from each child's title; the panels arrive in $content
 * (tab/render.php), wired to the list through IDs from the Interactive module bootstrap.
 * Inactive panels use hidden="until-found" so find-in-page and anchors still reach them.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var string    $content    Rendered panels.
 * @var \WP_Block $block      Block instance.
 */

use function WPBB\Modules\Interactive\instance_id;
use function WPBB\Modules\Interactive\panel_id;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( '' === trim( $content ) || 0 === count( $block->inner_blocks ) ) {
	return;
}

$wpbb_id          = instance_id( $block );
$wpbb_variant     = wpbb_enum( wpbb_attr( $attributes, 'variant' ), array( 'underline', 'pills', 'boxed' ) );
$wpbb_orientation = wpbb_enum( wpbb_attr( $attributes, 'orientation' ), array( 'horizontal', 'vertical' ) );
$wpbb_justify     = wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'left', 'center', 'stretch' ) );
$wpbb_active      = max( 0, min( count( $block->inner_blocks ) - 1, (int) wpbb_attr( $attributes, 'defaultTab', 0 ) ) );

$wpbb_list = '';
foreach ( $block->inner_blocks as $wpbb_i => $wpbb_tab ) {
	$wpbb_attrs = $wpbb_tab->attributes;
	$wpbb_title = wp_strip_all_tags( isset( $wpbb_attrs['title'] ) ? $wpbb_attrs['title'] : '' );
	if ( '' === $wpbb_title ) {
		/* translators: %d: tab number */
		$wpbb_title = sprintf( __( 'Tab %d', 'brigade-blocks-addons' ), $wpbb_i + 1 );
	}
	$wpbb_is_active = $wpbb_i === $wpbb_active;
	$wpbb_list     .= sprintf(
		'<button type="button" role="tab" class="%1$s" id="%2$s" aria-controls="%3$s" aria-selected="%4$s" tabindex="%5$s">%6$s<span>%7$s</span></button>',
		esc_attr( wpbb_classes( array( 'wpbb-tabs__tab', 'is-active' => $wpbb_is_active ) ) ),
		esc_attr( $wpbb_id . '-tab-' . $wpbb_i ),
		esc_attr( panel_id( $wpbb_id, $wpbb_i, $wpbb_attrs ) ),
		$wpbb_is_active ? 'true' : 'false',
		$wpbb_is_active ? '0' : '-1',
		wpbb_icon( isset( $wpbb_attrs['icon'] ) ? $wpbb_attrs['icon'] : '', array( 'size' => 18 ) ),
		esc_html( $wpbb_title )
	);
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes( array( 'wpbb-tabs', 'is-variant-' . $wpbb_variant, 'is-' . $wpbb_orientation, 'is-justify-' . $wpbb_justify ) ),
	)
);

printf(
	'<div %1$s><div class="wpbb-tabs__list" role="tablist" aria-orientation="%2$s">%3$s</div><div class="wpbb-tabs__panels">%4$s</div></div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	esc_attr( $wpbb_orientation ),
	wp_kses( $wpbb_list, wpbb_allowed_html() ),
	wp_kses( $content, wpbb_allowed_html() )
);
