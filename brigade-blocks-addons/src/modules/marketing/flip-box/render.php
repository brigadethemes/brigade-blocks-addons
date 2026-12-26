<?php
/**
 * Flip Box — server render. CSS-only: flips on hover, keyboard focus (:focus-within) and
 * tap (the box is focusable). Both faces stay in the accessibility tree.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_front_title = wp_strip_all_tags( wpbb_attr( $attributes, 'frontTitle' ) );
$wpbb_back_title  = wp_strip_all_tags( wpbb_attr( $attributes, 'backTitle' ) );
$wpbb_front_text  = wp_kses_post( wpbb_attr( $attributes, 'frontText' ) );
$wpbb_back_text   = wp_kses_post( wpbb_attr( $attributes, 'backText' ) );
if ( '' === $wpbb_front_title . $wpbb_back_title && '' === trim( wp_strip_all_tags( $wpbb_front_text . $wpbb_back_text ) ) ) {
	return;
}

$wpbb_effect      = wpbb_enum( wpbb_attr( $attributes, 'effect' ), array( 'flip-y', 'flip-x', 'fade', 'slide' ) );
$wpbb_front_style = wpbb_enum( wpbb_attr( $attributes, 'frontStyle' ), array( 'light', 'tint', 'dark', 'image' ) );
$wpbb_back_style  = wpbb_enum( wpbb_attr( $attributes, 'backStyle' ), array( 'brand', 'dark', 'tint' ) );
$wpbb_align       = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'center', 'left' ) );
$wpbb_height      = max( 200, min( 640, (int) wpbb_attr( $attributes, 'height', 320 ) ) );
$wpbb_link        = wpbb_link_attrs( wpbb_attr( $attributes, 'url' ), ! empty( $attributes['newTab'] ), ! empty( $attributes['nofollow'] ) );
$wpbb_button      = wpbb_attr( $attributes, 'buttonText', __( 'Learn more', 'brigade-blocks-addons' ) );

$wpbb_front_bg = '';
if ( 'image' === $wpbb_front_style ) {
	$wpbb_image_id  = absint( wpbb_attr( $attributes, 'imageId', 0 ) );
	$wpbb_image_url = $wpbb_image_id ? wp_get_attachment_image_url( $wpbb_image_id, 'large' ) : '';
	if ( ! $wpbb_image_url ) {
		$wpbb_image_url = wpbb_attr( $attributes, 'imageUrl' );
	}
	if ( $wpbb_image_url ) {
		$wpbb_front_bg = ' style="background-image:url(' . esc_url( $wpbb_image_url ) . ')"';
	}
}

$wpbb_badge = wpbb_badge(
	array(
		'icon'      => wpbb_attr( $attributes, 'icon' ),
		'iconStyle' => 'warm',
		'iconSize'  => 28,
		'badgeSize' => 64,
	)
);

// The box takes focus so keyboard and touch users can flip it (focus-within flips it).
$wpbb_extra = array(
	'class' => wpbb_classes( array( 'wpbb-flip', 'is-effect-' . $wpbb_effect, 'has-text-align-' . $wpbb_align ) ),
	'style' => wpbb_style( array( '--wpbb-flip-height' => $wpbb_height . 'px' ) ),
);
// With a link, keyboard users reach the card through its button, so the box only needs
// to take focus from a tap (-1: not in the Tab order) for touch screens to flip it.
$wpbb_extra['tabindex'] = '' === $wpbb_link ? '0' : '-1';
$wpbb_wrapper = get_block_wrapper_attributes( $wpbb_extra );
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<div class="wpbb-flip__inner">
		<div class="wpbb-flip__face wpbb-flip__front is-style-<?php echo esc_attr( $wpbb_front_style ); ?>"<?php echo wp_kses( $wpbb_front_bg, wpbb_allowed_html() ); ?>>
			<?php echo wp_kses( $wpbb_badge, wpbb_allowed_html() ); ?>
			<?php if ( '' !== $wpbb_front_title ) : ?>
				<h3 class="wpbb-flip__title"><?php echo esc_html( $wpbb_front_title ); ?></h3>
			<?php endif; ?>
			<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_front_text ) ) ) : ?>
				<p class="wpbb-flip__text"><?php echo wp_kses( $wpbb_front_text, wpbb_allowed_html() ); ?></p>
			<?php endif; ?>
		</div>
		<div class="wpbb-flip__face wpbb-flip__back is-style-<?php echo esc_attr( $wpbb_back_style ); ?>">
			<?php if ( '' !== $wpbb_back_title ) : ?>
				<h3 class="wpbb-flip__title"><?php echo esc_html( $wpbb_back_title ); ?></h3>
			<?php endif; ?>
			<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_back_text ) ) ) : ?>
				<p class="wpbb-flip__text"><?php echo wp_kses( $wpbb_back_text, wpbb_allowed_html() ); ?></p>
			<?php endif; ?>
			<?php if ( '' !== $wpbb_link ) : ?>
				<a class="wpbb-flip__button"<?php echo wp_kses( $wpbb_link, wpbb_allowed_html() ); ?>>
					<?php echo esc_html( $wpbb_button ); ?>
					<?php echo wp_kses( wpbb_icon( 'arrow-right', array( 'size' => 18 ) ), wpbb_allowed_html() ); ?>
				</a>
			<?php endif; ?>
		</div>
	</div>
</div>
