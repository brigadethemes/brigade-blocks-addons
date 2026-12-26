<?php
/**
 * Social Icons — server render. Networks without a link are skipped; nothing is
 * output when none has one.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_list = \WPBB\Social::render_list(
	(array) wpbb_attr( $attributes, 'items', array() ),
	array(
		'style'   => wpbb_attr( $attributes, 'iconStyle', 'brand' ),
		'shape'   => wpbb_attr( $attributes, 'shape', 'circle' ),
		'size'    => (int) wpbb_attr( $attributes, 'size', 18 ),
		'labels'  => ! empty( $attributes['showLabels'] ),
		'new_tab' => ! isset( $attributes['newTab'] ) || ! empty( $attributes['newTab'] ),
	)
);
if ( '' === $wpbb_list ) {
	return;
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes( array( 'wpbb-social-icons', 'is-justify-' . wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'left', 'center', 'right' ) ) ) ),
		'style' => wpbb_style( array( '--wpbb-social-gap' => max( 0, min( 48, (int) wpbb_attr( $attributes, 'gap', 10 ) ) ) . 'px' ) ),
	)
);
?>
<nav <?php echo wp_kses_data( $wpbb_wrapper ); ?> aria-label="<?php esc_attr_e( 'Social media', 'brigade-blocks-addons' ); ?>">
	<?php echo wp_kses( $wpbb_list, wpbb_allowed_html() ); ?>
</nav>
