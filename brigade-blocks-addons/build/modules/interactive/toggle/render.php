<?php
/**
 * Content Toggle — server render. Panels arrive in $content (toggle-panel/render.php).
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

if ( count( $block->inner_blocks ) < 2 ) {
	return;
}

$wpbb_id      = instance_id( $block );
$wpbb_control = wpbb_enum( wpbb_attr( $attributes, 'control' ), array( 'switch', 'segmented' ) );
$wpbb_justify = wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'center', 'left', 'right' ) );
$wpbb_labels  = array(
	wp_strip_all_tags( wpbb_attr( $attributes, 'labelPrimary', __( 'Monthly', 'brigade-blocks-addons' ) ) ),
	wp_strip_all_tags( wpbb_attr( $attributes, 'labelSecondary', __( 'Yearly', 'brigade-blocks-addons' ) ) ),
);
$wpbb_panels  = array(
	panel_id( $wpbb_id, 0, $block->inner_blocks[0]->attributes ),
	panel_id( $wpbb_id, 1, $block->inner_blocks[1]->attributes ),
);
$wpbb_badge   = wp_strip_all_tags( wpbb_attr( $attributes, 'badge' ) );

$wpbb_label_button = static function ( $index ) use ( $wpbb_labels, $wpbb_panels ) {
	return sprintf(
		'<button type="button" class="%1$s" data-wpbb-toggle="%2$d" aria-pressed="%3$s" aria-controls="%4$s">%5$s</button>',
		esc_attr( 'wpbb-toggle__label' . ( 0 === $index ? ' is-active' : '' ) ),
		$index,
		0 === $index ? 'true' : 'false',
		esc_attr( $wpbb_panels[ $index ] ),
		esc_html( $wpbb_labels[ $index ] )
	);
};

$wpbb_control_html = $wpbb_label_button( 0 );
if ( 'switch' === $wpbb_control ) {
	$wpbb_control_html .= sprintf(
		'<button type="button" class="wpbb-toggle__switch" role="switch" aria-checked="false" aria-label="%1$s" aria-controls="%2$s" data-wpbb-toggle="switch"></button>',
		esc_attr( $wpbb_labels[1] ),
		esc_attr( implode( ' ', $wpbb_panels ) )
	);
}
$wpbb_control_html .= $wpbb_label_button( 1 );
if ( '' !== $wpbb_badge ) {
	$wpbb_control_html .= '<span class="wpbb-toggle__badge">' . esc_html( $wpbb_badge ) . '</span>';
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array( 'class' => wpbb_classes( array( 'wpbb-toggle', 'is-justify-' . $wpbb_justify ) ) )
);

printf(
	'<div %1$s><div class="wpbb-toggle__control is-%2$s" role="group" aria-label="%3$s">%4$s</div><div class="wpbb-toggle__panels">%5$s</div></div>',
	wp_kses( $wpbb_wrapper, wpbb_allowed_html() ),
	esc_attr( $wpbb_control ),
	esc_attr( $wpbb_labels[0] . ' / ' . $wpbb_labels[1] ),
	wp_kses( $wpbb_control_html, wpbb_allowed_html() ),
	wp_kses( $content, wpbb_allowed_html() )
);
