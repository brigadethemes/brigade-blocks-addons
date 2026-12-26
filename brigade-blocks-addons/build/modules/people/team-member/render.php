<?php
/**
 * Team Member — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_inline = array(
	'strong' => array(),
	'em'     => array(),
);
$wpbb_name   = wp_kses( wpbb_attr( $attributes, 'name' ), $wpbb_inline );
$wpbb_role   = wp_kses( wpbb_attr( $attributes, 'role' ), $wpbb_inline );
$wpbb_bio    = wp_kses_post( wpbb_attr( $attributes, 'bio' ) );
$wpbb_img    = wpbb_image( $attributes, array( 'class' => 'wpbb-team__img' ) );

if ( '' === $wpbb_img && '' === trim( wp_strip_all_tags( $wpbb_name . $wpbb_role . $wpbb_bio ) ) ) {
	return;
}

$wpbb_layout = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'stacked', 'horizontal', 'overlay' ) );
$wpbb_align  = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'center', 'left' ) );
$wpbb_shape  = 'overlay' === $wpbb_layout ? 'rectangle' : wpbb_enum( wpbb_attr( $attributes, 'imageShape' ), array( 'rectangle', 'circle' ) );
$wpbb_ratio  = 'circle' === $wpbb_shape ? '1/1' : wpbb_enum( wpbb_attr( $attributes, 'aspectRatio' ), array( '4/5', '1/1', '3/4', '4/3' ) );
$wpbb_tag    = wpbb_enum( wpbb_attr( $attributes, 'nameTag' ), array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) );

$wpbb_social = \WPBB\Social::render_list(
	(array) wpbb_attr( $attributes, 'social', array() ),
	array(
		'style'   => wpbb_attr( $attributes, 'socialStyle', 'tint' ),
		'shape'   => wpbb_attr( $attributes, 'socialShape', 'circle' ),
		'size'    => (int) wpbb_attr( $attributes, 'socialSize', 16 ),
		'new_tab' => ! isset( $attributes['newTab'] ) || ! empty( $attributes['newTab'] ),
		'class'   => 'wpbb-team__social',
	)
);

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-team',
				'is-layout-' . $wpbb_layout,
				'is-style-' . wpbb_enum( wpbb_attr( $attributes, 'cardStyle' ), array( 'card', 'tint', 'plain' ) ),
				'is-shape-' . $wpbb_shape,
				'has-text-align-' . $wpbb_align,
			)
		),
	)
);
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php if ( '' !== $wpbb_img ) : ?>
		<div class="wpbb-team__media" style="<?php echo esc_attr( wpbb_style( array( 'aspect-ratio' => $wpbb_ratio ) ) ); ?>">
			<?php echo wp_kses( $wpbb_img, wpbb_allowed_html() ); ?>
		</div>
	<?php endif; ?>
	<div class="wpbb-team__body">
		<?php if ( '' !== $wpbb_name ) : ?>
			<<?php echo tag_escape( $wpbb_tag ); ?> class="wpbb-team__name"><?php echo wp_kses( $wpbb_name, $wpbb_inline ); ?></<?php echo tag_escape( $wpbb_tag ); ?>>
		<?php endif; ?>
		<?php if ( '' !== $wpbb_role ) : ?>
			<p class="wpbb-team__role"><?php echo wp_kses( $wpbb_role, $wpbb_inline ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_bio ) ) ) : ?>
			<p class="wpbb-team__bio"><?php echo wp_kses( $wpbb_bio, wpbb_allowed_html() ); ?></p>
		<?php endif; ?>
		<?php echo wp_kses( $wpbb_social, wpbb_allowed_html() ); ?>
	</div>
</div>
