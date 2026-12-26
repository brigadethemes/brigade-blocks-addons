<?php
/**
 * Progress Bar — server render. The bar is full width by default; view.js adds
 * `is-pending` before first paint and removes it in view, so without JS it simply shows.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_value    = max( 0, min( 100, (int) wpbb_attr( $attributes, 'value', 0 ) ) );
$wpbb_label    = wp_strip_all_tags( wpbb_attr( $attributes, 'label' ) );
$wpbb_show     = ! isset( $attributes['showValue'] ) || ! empty( $attributes['showValue'] );
$wpbb_position = wpbb_enum( wpbb_attr( $attributes, 'valuePosition' ), array( 'above', 'inside' ) );
$wpbb_color    = wpbb_enum( wpbb_attr( $attributes, 'color' ), array( 'brand', 'ink', 'mint' ) );
$wpbb_size     = wpbb_enum( wpbb_attr( $attributes, 'size' ), array( 'md', 'sm', 'lg' ) );
$wpbb_animate  = ! isset( $attributes['animate'] ) || ! empty( $attributes['animate'] );
$wpbb_label_id = wp_unique_id( 'wpbb-progress-' );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-progress',
				'is-color-' . $wpbb_color,
				'is-size-' . $wpbb_size,
				'is-value-' . $wpbb_position,
				'is-striped' => ! empty( $attributes['striped'] ),
				'is-animated' => $wpbb_animate,
			)
		),
		'style' => wpbb_style( array( '--wpbb-progress' => $wpbb_value . '%' ) ),
	)
);

$wpbb_value_html = $wpbb_show ? '<span class="wpbb-progress__value" aria-hidden="true">' . (int) $wpbb_value . '%</span>' : '';
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php if ( '' !== $wpbb_label || ( $wpbb_show && 'above' === $wpbb_position ) ) : ?>
		<div class="wpbb-progress__head">
			<span class="wpbb-progress__label" id="<?php echo esc_attr( $wpbb_label_id ); ?>"><?php echo esc_html( $wpbb_label ); ?></span>
			<?php echo wp_kses( 'above' === $wpbb_position ? $wpbb_value_html : '', wpbb_allowed_html() ); ?>
		</div>
	<?php endif; ?>
	<div class="wpbb-progress__track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="<?php echo (int) $wpbb_value; ?>"<?php echo '' !== $wpbb_label ? ' aria-labelledby="' . esc_attr( $wpbb_label_id ) . '"' : ' aria-label="' . esc_attr__( 'Progress', 'brigade-blocks-addons' ) . '"'; ?>>
		<div class="wpbb-progress__bar"><?php echo wp_kses( 'inside' === $wpbb_position ? $wpbb_value_html : '', wpbb_allowed_html() ); ?></div>
	</div>
</div>
