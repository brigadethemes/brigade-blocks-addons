<?php
/**
 * User Profile — server render for the current visitor.
 *
 * Note for cached sites: this output is per visitor, like any logged-in content;
 * full-page caches normally skip logged-in visitors.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

global $wp;
$wpbb_current = home_url( isset( $wp->request ) ? user_trailingslashit( $wp->request ) : '/' );
$wpbb_classes = wpbb_classes( array( 'wpbb-profile', 'is-layout-' . wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'horizontal', 'vertical' ) ) ) );

if ( ! is_user_logged_in() ) {
	if ( 'hide' === wpbb_attr( $attributes, 'loggedOut', 'login-link' ) ) {
		return;
	}
	$wpbb_login_url = wpbb_attr( $attributes, 'loginUrl' );
	$wpbb_login_url = '' !== $wpbb_login_url ? wp_validate_redirect( esc_url_raw( $wpbb_login_url ), wp_login_url( $wpbb_current ) ) : wp_login_url( $wpbb_current );
	$wpbb_text      = wpbb_attr( $attributes, 'loginText' );
	printf(
		'<div %1$s><a class="wpbb-profile__link is-primary" href="%2$s">%3$s</a></div>',
		wp_kses_data( get_block_wrapper_attributes( array( 'class' => $wpbb_classes . ' is-logged-out' ) ) ),
		esc_url( $wpbb_login_url ),
		esc_html( '' !== $wpbb_text ? $wpbb_text : __( 'Log in', 'brigade-blocks-addons' ) )
	);
	return;
}

$wpbb_user = wp_get_current_user();
$wpbb_size = max( 32, min( 192, (int) wpbb_attr( $attributes, 'avatarSize', 72 ) ) );

$wpbb_account_url = function_exists( 'wc_get_page_permalink' ) && wc_get_page_id( 'myaccount' ) > 0
	? wc_get_page_permalink( 'myaccount' )
	: get_edit_profile_url( $wpbb_user->ID );
/**
 * Filter the "My account" link of the User Profile block.
 *
 * @param string   $url  URL.
 * @param \WP_User $user Current user.
 */
$wpbb_account_url = apply_filters( 'wpbb_user_profile_account_url', $wpbb_account_url, $wpbb_user );

$wpbb_avatar = '';
if ( ! isset( $attributes['showAvatar'] ) || ! empty( $attributes['showAvatar'] ) ) {
	$wpbb_avatar = get_avatar( $wpbb_user->ID, $wpbb_size, '', '', array( 'class' => 'wpbb-profile__avatar' ) );
}

$wpbb_greeting = wpbb_attr( $attributes, 'greeting' );
$wpbb_body     = '';
if ( '' !== $wpbb_greeting ) {
	$wpbb_body .= '<p class="wpbb-profile__greeting">' . esc_html( $wpbb_greeting ) . '</p>';
}
$wpbb_body .= '<p class="wpbb-profile__name">' . esc_html( $wpbb_user->display_name ) . '</p>';
if ( ! empty( $attributes['showEmail'] ) ) {
	$wpbb_body .= '<p class="wpbb-profile__email">' . esc_html( $wpbb_user->user_email ) . '</p>';
}
if ( ( ! isset( $attributes['showBio'] ) || ! empty( $attributes['showBio'] ) ) && '' !== trim( (string) $wpbb_user->description ) ) {
	$wpbb_body .= '<p class="wpbb-profile__bio">' . esc_html( wp_trim_words( $wpbb_user->description, 40 ) ) . '</p>';
}

$wpbb_links = '';
if ( ! isset( $attributes['showAccountLink'] ) || ! empty( $attributes['showAccountLink'] ) ) {
	$wpbb_account_text = wpbb_attr( $attributes, 'accountLinkText' );
	$wpbb_links       .= '<a class="wpbb-profile__link is-primary" href="' . esc_url( $wpbb_account_url ) . '">' . esc_html( '' !== $wpbb_account_text ? $wpbb_account_text : __( 'My account', 'brigade-blocks-addons' ) ) . '</a>';
}
if ( ! isset( $attributes['showLogout'] ) || ! empty( $attributes['showLogout'] ) ) {
	$wpbb_links .= '<a class="wpbb-profile__link" href="' . esc_url( wp_logout_url( $wpbb_current ) ) . '">' . esc_html__( 'Log out', 'brigade-blocks-addons' ) . '</a>';
}
if ( '' !== $wpbb_links ) {
	$wpbb_body .= '<p class="wpbb-profile__links">' . $wpbb_links . '</p>';
}

printf(
	'<div %1$s>%2$s<div class="wpbb-profile__body">%3$s</div></div>',
	wp_kses_data( get_block_wrapper_attributes( array( 'class' => $wpbb_classes ) ) ),
	wp_kses( $wpbb_avatar, wpbb_allowed_html() ),
	wp_kses( $wpbb_body, wpbb_allowed_html() )
);
