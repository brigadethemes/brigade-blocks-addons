<?php
/**
 * Call to Action — server render. Buttons are inner wpbb/button blocks in $content.
 *
 * @package WPBB
 *
 * @var array  $attributes Block attributes.
 * @var string $content    Rendered buttons.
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
$wpbb_text  = wp_kses_post( wpbb_attr( $attributes, 'text' ) );
if ( '' === trim( wp_strip_all_tags( $wpbb_title . $wpbb_text ) ) && '' === trim( $content ) ) {
	return;
}

$wpbb_layout  = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'split', 'stacked' ) );
$wpbb_bg      = wpbb_enum( wpbb_attr( $attributes, 'background' ), array( 'ink', 'brand', 'tint', 'image' ) );
$wpbb_align   = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'left', 'center' ) );
$wpbb_overlay = max( 20, min( 90, (int) wpbb_attr( $attributes, 'overlay', 60 ) ) ) / 100;
$wpbb_eyebrow = wpbb_attr( $attributes, 'eyebrow' );

$wpbb_styles = array( '--wpbb-cta-overlay' => (string) $wpbb_overlay );
if ( 'image' === $wpbb_bg ) {
	$wpbb_image_id  = absint( wpbb_attr( $attributes, 'imageId', 0 ) );
	$wpbb_image_url = $wpbb_image_id ? wp_get_attachment_image_url( $wpbb_image_id, 'full' ) : '';
	if ( ! $wpbb_image_url ) {
		$wpbb_image_url = wpbb_attr( $attributes, 'imageUrl' );
	}
	if ( $wpbb_image_url ) {
		$wpbb_styles['background-image'] = 'url(' . esc_url_raw( $wpbb_image_url ) . ')';

		// Position (focal point), fit, repeat and attachment — only when not the default.
		$wpbb_focal = isset( $attributes['focalPoint'] ) && is_array( $attributes['focalPoint'] ) ? $attributes['focalPoint'] : array();
		$wpbb_fx    = isset( $wpbb_focal['x'] ) ? max( 0, min( 1, (float) $wpbb_focal['x'] ) ) : 0.5;
		$wpbb_fy    = isset( $wpbb_focal['y'] ) ? max( 0, min( 1, (float) $wpbb_focal['y'] ) ) : 0.5;
		if ( 0.5 !== $wpbb_fx || 0.5 !== $wpbb_fy ) {
			$wpbb_styles['background-position'] = round( $wpbb_fx * 100, 2 ) . '% ' . round( $wpbb_fy * 100, 2 ) . '%';
		}
		$wpbb_fit = wpbb_enum( wpbb_attr( $attributes, 'imageFit' ), array( 'cover', 'contain', 'auto' ) );
		if ( 'cover' !== $wpbb_fit ) {
			$wpbb_styles['background-size'] = $wpbb_fit;
			if ( ! empty( $attributes['imageRepeat'] ) ) {
				$wpbb_styles['background-repeat'] = 'repeat';
			}
		}
		if ( ! empty( $attributes['imageFixed'] ) ) {
			$wpbb_styles['background-attachment'] = 'fixed';
		}
	}
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes( array( 'wpbb-cta', 'is-layout-' . $wpbb_layout, 'is-bg-' . $wpbb_bg, 'has-text-align-' . $wpbb_align ) ),
		'style' => wpbb_style( $wpbb_styles ),
	)
);
?>
<section <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<div class="wpbb-cta__body">
		<?php if ( '' !== $wpbb_eyebrow ) : ?>
			<span class="wpbb-cta__eyebrow"><?php echo esc_html( $wpbb_eyebrow ); ?></span>
		<?php endif; ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_title ) ) ) : ?>
			<h2 class="wpbb-cta__title"><?php echo wp_kses( $wpbb_title, wpbb_allowed_html() ); ?></h2>
		<?php endif; ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_text ) ) ) : ?>
			<p class="wpbb-cta__text"><?php echo wp_kses( $wpbb_text, wpbb_allowed_html() ); ?></p>
		<?php endif; ?>
	</div>
	<?php if ( '' !== trim( $content ) ) : ?>
		<div class="wpbb-cta__actions"><?php echo wp_kses( $content, wpbb_allowed_html() ); ?></div>
	<?php endif; ?>
</section>
