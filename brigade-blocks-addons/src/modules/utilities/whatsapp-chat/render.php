<?php
/**
 * WhatsApp Chat — server render. Links to https://wa.me/<number>; nothing is loaded
 * from WhatsApp until the visitor clicks. The greeting card is a <details> element,
 * so it opens and closes without JavaScript (view.js adds Escape and click-outside).
 * Nothing is output without a valid phone number.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_phone = preg_replace( '/\D+/', '', (string) wpbb_attr( $attributes, 'phone' ) );
if ( strlen( $wpbb_phone ) < 6 || strlen( $wpbb_phone ) > 15 ) {
	return;
}

$wpbb_message = trim( (string) wpbb_attr( $attributes, 'message' ) );
$wpbb_href    = 'https://wa.me/' . $wpbb_phone . ( '' !== $wpbb_message ? '?text=' . rawurlencode( $wpbb_message ) : '' );

$wpbb_mode     = wpbb_enum( wpbb_attr( $attributes, 'mode' ), array( 'floating', 'inline' ) );
$wpbb_floating = 'floating' === $wpbb_mode;
$wpbb_popup    = $wpbb_floating && ( ! isset( $attributes['popup'] ) || ! empty( $attributes['popup'] ) );
$wpbb_text     = wpbb_attr( $attributes, 'buttonText', __( 'Chat on WhatsApp', 'brigade-blocks-addons' ) );
$wpbb_label    = ! $wpbb_floating || ! empty( $attributes['showButtonText'] );
$wpbb_icon     = \WPBB\Social::icon( 'whatsapp', $wpbb_floating ? 28 : 20 );
$wpbb_new_tab  = '<span class="wpbb-sr-only"> ' . esc_html__( '(opens in a new tab)', 'brigade-blocks-addons' ) . '</span>';

$wpbb_button_inner = '<span class="wpbb-wa__icon">' . $wpbb_icon . '</span>'
	. ( $wpbb_label ? '<span class="wpbb-wa__text">' . esc_html( $wpbb_text ) . '</span>' : '<span class="wpbb-sr-only">' . esc_html( $wpbb_text ) . '</span>' );

if ( $wpbb_popup ) {
	$wpbb_name     = sanitize_text_field( wpbb_attr( $attributes, 'agentName' ) );
	$wpbb_role     = sanitize_text_field( wpbb_attr( $attributes, 'agentRole', __( 'Typically replies within an hour', 'brigade-blocks-addons' ) ) );
	$wpbb_greeting = sanitize_textarea_field( wpbb_attr( $attributes, 'greeting', __( 'Hi there! How can we help you?', 'brigade-blocks-addons' ) ) );

	$wpbb_avatar = '';
	$wpbb_img_id = absint( wpbb_attr( $attributes, 'id', 0 ) );
	if ( $wpbb_img_id ) {
		$wpbb_avatar = wp_get_attachment_image( $wpbb_img_id, 'thumbnail', false, array( 'class' => 'wpbb-wa__avatar', 'alt' => '' ) );
	}
	if ( '' === $wpbb_avatar && '' !== wpbb_attr( $attributes, 'url' ) ) {
		$wpbb_avatar = '<img class="wpbb-wa__avatar" src="' . esc_url( wpbb_attr( $attributes, 'url' ) ) . '" alt="" width="44" height="44" loading="lazy" decoding="async" />';
	}
	if ( '' === $wpbb_avatar ) {
		$wpbb_avatar = '<span class="wpbb-wa__avatar is-icon">' . \WPBB\Social::icon( 'whatsapp', 22 ) . '</span>';
	}

	$wpbb_inner = '<details class="wpbb-wa__details" data-wpbb-wa>'
		. '<summary class="wpbb-wa__button">' . $wpbb_button_inner . '</summary>'
		. '<div class="wpbb-wa__card">'
		. '<div class="wpbb-wa__head">' . $wpbb_avatar . '<div class="wpbb-wa__who">'
		. ( '' !== $wpbb_name ? '<p class="wpbb-wa__name">' . esc_html( $wpbb_name ) . '</p>' : '' )
		. ( '' !== $wpbb_role ? '<p class="wpbb-wa__role">' . esc_html( $wpbb_role ) . '</p>' : '' )
		. '</div></div>'
		. ( '' !== $wpbb_greeting ? '<p class="wpbb-wa__greeting">' . nl2br( esc_html( $wpbb_greeting ) ) . '</p>' : '' )
		. '<a class="wpbb-wa__start" href="' . esc_url( $wpbb_href ) . '" target="_blank" rel="noopener noreferrer">'
		. \WPBB\Social::icon( 'whatsapp', 18 ) . '<span>' . esc_html__( 'Start chat', 'brigade-blocks-addons' ) . '</span>' . $wpbb_new_tab . '</a>'
		. '</div></details>';
} else {
	$wpbb_inner = '<a class="wpbb-wa__button" href="' . esc_url( $wpbb_href ) . '" target="_blank" rel="noopener noreferrer">' . $wpbb_button_inner . $wpbb_new_tab . '</a>';
}

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-wa',
				'is-' . $wpbb_mode,
				$wpbb_floating ? 'is-position-' . wpbb_enum( wpbb_attr( $attributes, 'position' ), array( 'right', 'left' ) ) : '',
				'is-show-' . wpbb_enum( wpbb_attr( $attributes, 'showOn' ), array( 'all', 'desktop', 'mobile' ) ),
				'has-text' => $wpbb_label,
			)
		),
	)
);
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>><?php echo wp_kses( $wpbb_inner, wpbb_allowed_html() ); ?></div>
