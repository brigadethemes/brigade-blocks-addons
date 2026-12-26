<?php
/**
 * Image — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_img = wpbb_image( $attributes, array( 'class' => 'wpbb-image__img' ) );
if ( '' === $wpbb_img ) {
	return;
}

$wpbb_ratio   = wpbb_enum( wpbb_attr( $attributes, 'aspectRatio' ), array( 'auto', '1/1', '4/3', '3/2', '16/9', '3/4' ) );
$wpbb_hover   = wpbb_enum( wpbb_attr( $attributes, 'hover' ), array( 'none', 'zoom', 'lift' ) );
$wpbb_justify = wpbb_enum( wpbb_attr( $attributes, 'justify' ), array( 'left', 'center', 'right' ) );
$wpbb_max     = absint( wpbb_attr( $attributes, 'maxWidth', 0 ) );
$wpbb_caption = wp_kses_post( wpbb_attr( $attributes, 'caption' ) );
$wpbb_link    = wpbb_link_attrs( wpbb_attr( $attributes, 'href' ), ! empty( $attributes['newTab'] ), ! empty( $attributes['nofollow'] ) );
$wpbb_rounded = ! isset( $attributes['rounded'] ) || ! empty( $attributes['rounded'] );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-image',
				'is-justify-' . $wpbb_justify,
				'has-hover-' . $wpbb_hover,
				'is-rounded' => $wpbb_rounded,
			)
		),
	)
);

$wpbb_frame_style = wpbb_style(
	array(
		'aspect-ratio' => 'auto' !== $wpbb_ratio ? $wpbb_ratio : '',
		'max-width'    => $wpbb_max ? $wpbb_max . 'px' : '',
	)
);

$wpbb_frame = '' !== $wpbb_link
	? '<a class="wpbb-image__frame"' . $wpbb_link . ( $wpbb_frame_style ? ' style="' . esc_attr( $wpbb_frame_style ) . '"' : '' ) . '>' . $wpbb_img . '</a>'
	: '<div class="wpbb-image__frame"' . ( $wpbb_frame_style ? ' style="' . esc_attr( $wpbb_frame_style ) . '"' : '' ) . '>' . $wpbb_img . '</div>';
?>
<figure <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php echo wp_kses( $wpbb_frame, wpbb_allowed_html() ); ?>
	<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_caption ) ) ) : ?>
		<figcaption class="wpbb-image__caption"><?php echo wp_kses( $wpbb_caption, wpbb_allowed_html() ); ?></figcaption>
	<?php endif; ?>
</figure>
