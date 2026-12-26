<?php
/**
 * Login Form — server render: login, registration and lost-password panels.
 *
 * Each panel is a real form posting to wp-login.php with its field names, so it
 * works without JavaScript. With JavaScript (and "submit without reloading" on),
 * view.js sends it to the account endpoints instead and shows the result inline.
 * Panel links carry ?wpbb_account=… so they also work without JavaScript.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

use WPBB\Modules\Forms\Account;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Account::class ) ) {
	return;
}

$wpbb_preview = defined( 'REST_REQUEST' ) && REST_REQUEST; // Editor preview: always show the form.

global $wp;
$wpbb_current = home_url( isset( $wp->request ) ? user_trailingslashit( $wp->request ) : '/' );

// Logged-in visitors: a short note, or nothing.
if ( is_user_logged_in() && ! $wpbb_preview ) {
	if ( 'hide' === wpbb_attr( $attributes, 'loggedIn', 'message' ) ) {
		return;
	}
	$wpbb_user = wp_get_current_user();
	printf(
		'<div %1$s><p class="wpbb-account__logged-in">%2$s <a href="%3$s">%4$s</a></p></div>',
		wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-account is-logged-in' ) ) ),
		/* translators: %s: user display name */
		sprintf( esc_html__( 'You are logged in as %s.', 'brigade-blocks-addons' ), '<strong>' . esc_html( $wpbb_user->display_name ) . '</strong>' ),
		esc_url( wp_logout_url( $wpbb_current ) ),
		esc_html__( 'Log out', 'brigade-blocks-addons' )
	);
	return;
}

$wpbb_can_register = (bool) get_option( 'users_can_register' );
$wpbb_panels       = array( 'login', 'lost-password' );
if ( $wpbb_can_register ) {
	$wpbb_panels[] = 'register';
}

// Visible panel: the ?wpbb_account link that was followed, else the block setting.
$wpbb_active = wpbb_enum( wpbb_attr( $attributes, 'form', 'login' ), $wpbb_panels );
if ( isset( $_GET['wpbb_account'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only: chooses which panel to show.
	$wpbb_requested = sanitize_key( wp_unslash( $_GET['wpbb_account'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only: chooses which panel to show.
	if ( in_array( $wpbb_requested, $wpbb_panels, true ) ) {
		$wpbb_active = $wpbb_requested;
	}
}

// Where to go after logging in.
switch ( wpbb_attr( $attributes, 'redirect', 'current' ) ) {
	case 'home':
		$wpbb_redirect = home_url( '/' );
		break;
	case 'custom':
		$wpbb_redirect = wp_validate_redirect( esc_url_raw( wpbb_attr( $attributes, 'redirectUrl' ) ), $wpbb_current );
		break;
	default:
		$wpbb_redirect = $wpbb_current;
}

$wpbb_id    = wp_unique_id( 'wpbb-account-' );
$wpbb_ajax  = ! isset( $attributes['ajax'] ) || ! empty( $attributes['ajax'] );
$wpbb_title = ! isset( $attributes['showTitle'] ) || ! empty( $attributes['showTitle'] );
$wpbb_nonce = wp_create_nonce( Account::NONCE );

/**
 * Link that switches to another panel (a real URL without JavaScript).
 *
 * @param string $panel Panel.
 * @param string $text  Link text.
 */
$wpbb_switch = static function ( $panel, $text ) use ( $wpbb_current, $wpbb_id ) {
	return sprintf(
		'<a href="%1$s" data-wpbb-switch="%2$s">%3$s</a>',
		esc_url( add_query_arg( 'wpbb_account', $panel, $wpbb_current ) . '#' . $wpbb_id ),
		esc_attr( $panel ),
		esc_html( $text )
	);
};

/**
 * One labelled input.
 *
 * @param string $name         Field name.
 * @param string $label        Label.
 * @param string $type         Input type.
 * @param string $autocomplete Autocomplete token.
 * @param string $panel        Panel (keeps IDs unique across panels).
 */
$wpbb_input = static function ( $name, $label, $type, $autocomplete, $panel ) use ( $wpbb_id ) {
	$id = $wpbb_id . '-' . $panel . '-' . $name;
	return sprintf(
		'<p class="wpbb-account__field"><label class="wpbb-account__label" for="%1$s">%2$s</label><input class="wpbb-account__input" id="%1$s" name="%3$s" type="%4$s" autocomplete="%5$s" required /></p>',
		esc_attr( $id ),
		esc_html( $label ),
		esc_attr( $name ),
		esc_attr( $type ),
		esc_attr( $autocomplete )
	);
};

/**
 * Wrap a panel: title, intro, form, message area and links.
 *
 * @param string $panel  Panel.
 * @param string $title  Title.
 * @param string $intro  Intro text ('' for none).
 * @param string $action Native form action (wp-login.php).
 * @param string $fields Form fields (escaped).
 * @param string $button Button text.
 * @param string $links  Links below (escaped).
 */
$wpbb_panel = static function ( $panel, $title, $intro, $action, $fields, $button, $links ) use ( $wpbb_id, $wpbb_active, $wpbb_ajax, $wpbb_title, $wpbb_nonce ) {
	$endpoint = rest_url( Account::NAMESPACE_V1 . '/account/' . $panel );
	return sprintf(
		'<div class="wpbb-account__panel" data-panel="%1$s"%2$s>%3$s%4$s<form class="wpbb-account__form" method="post" action="%5$s"%6$s>%7$s<input type="hidden" name="_wpbb_nonce" value="%8$s" /><div class="wpbb-account__message" role="alert" hidden></div><p class="wpbb-account__submit"><button type="submit" class="wpbb-account__button">%9$s</button></p></form>%10$s</div>',
		esc_attr( $panel ),
		$wpbb_active === $panel ? '' : ' hidden',
		$wpbb_title ? '<h2 class="wpbb-account__title" id="' . esc_attr( $wpbb_id . '-' . $panel . '-title' ) . '">' . esc_html( $title ) . '</h2>' : '',
		'' !== $intro ? '<p class="wpbb-account__intro">' . esc_html( $intro ) . '</p>' : '',
		esc_url( $action ),
		$wpbb_ajax ? ' data-endpoint="' . esc_url( $endpoint ) . '"' : '',
		wp_kses( $fields, wpbb_allowed_html() ),
		esc_attr( $wpbb_nonce ),
		esc_html( $button ),
		wp_kses( $links ? '<p class="wpbb-account__links">' . $links . '</p>' : '', wpbb_allowed_html() )
	);
};

$wpbb_args = array(
	'form_id'  => $wpbb_id . '-login',
	'redirect' => $wpbb_redirect,
);

// ---------------------------------------------------------------- Log in.
$wpbb_login_fields  = apply_filters( 'login_form_top', '', $wpbb_args ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core filter, as in wp_login_form(), for captcha and security plugins.
$wpbb_login_fields .= $wpbb_input( 'log', __( 'Username or email address', 'brigade-blocks-addons' ), 'text', 'username', 'login' );
$wpbb_login_fields .= $wpbb_input( 'pwd', __( 'Password', 'brigade-blocks-addons' ), 'password', 'current-password', 'login' );
$wpbb_login_fields .= apply_filters( 'login_form_middle', '', $wpbb_args ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core filter, as in wp_login_form().
if ( ! isset( $attributes['showRemember'] ) || ! empty( $attributes['showRemember'] ) ) {
	$wpbb_login_fields .= '<p class="wpbb-account__remember"><label><input name="rememberme" type="checkbox" value="forever" /> ' . esc_html__( 'Remember me', 'brigade-blocks-addons' ) . '</label></p>';
}
$wpbb_login_fields .= '<input type="hidden" name="redirect_to" value="' . esc_url( $wpbb_redirect ) . '" />';
$wpbb_login_fields .= apply_filters( 'login_form_bottom', '', $wpbb_args ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core filter, as in wp_login_form().

$wpbb_login_links = array();
if ( ! isset( $attributes['showLostPassword'] ) || ! empty( $attributes['showLostPassword'] ) ) {
	$wpbb_login_links[] = $wpbb_switch( 'lost-password', __( 'Forgot your password?', 'brigade-blocks-addons' ) );
}
if ( $wpbb_can_register && ( ! isset( $attributes['showRegister'] ) || ! empty( $attributes['showRegister'] ) ) ) {
	$wpbb_login_links[] = '<span>' . esc_html__( 'No account yet?', 'brigade-blocks-addons' ) . ' ' . $wpbb_switch( 'register', __( 'Create one', 'brigade-blocks-addons' ) ) . '</span>';
}

$wpbb_html = $wpbb_panel(
	'login',
	__( 'Log in', 'brigade-blocks-addons' ),
	'',
	wp_login_url(),
	$wpbb_login_fields,
	__( 'Log in', 'brigade-blocks-addons' ),
	implode( '', $wpbb_login_links )
);

// ---------------------------------------------------------------- Register.
if ( $wpbb_can_register ) {
	ob_start();
	do_action( 'register_form' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core action, as on wp-login.php, for captcha and anti-spam plugins.
	$wpbb_register_extra = ob_get_clean();

	$wpbb_html .= $wpbb_panel(
		'register',
		__( 'Create an account', 'brigade-blocks-addons' ),
		__( 'We will email you a link to set your password.', 'brigade-blocks-addons' ),
		wp_registration_url(),
		$wpbb_input( 'user_login', __( 'Username', 'brigade-blocks-addons' ), 'text', 'username', 'register' )
			. $wpbb_input( 'user_email', __( 'Email address', 'brigade-blocks-addons' ), 'email', 'email', 'register' )
			. $wpbb_register_extra,
		__( 'Create account', 'brigade-blocks-addons' ),
		'<span>' . esc_html__( 'Already have an account?', 'brigade-blocks-addons' ) . ' ' . $wpbb_switch( 'login', __( 'Log in', 'brigade-blocks-addons' ) ) . '</span>'
	);
}

// ---------------------------------------------------------------- Lost password.
ob_start();
do_action( 'lostpassword_form' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core action, as on wp-login.php, for captcha plugins.
$wpbb_lost_extra = ob_get_clean();

$wpbb_html .= $wpbb_panel(
	'lost-password',
	__( 'Reset your password', 'brigade-blocks-addons' ),
	__( 'Enter your username or email address and we will email you a link to choose a new password.', 'brigade-blocks-addons' ),
	wp_lostpassword_url(),
	$wpbb_input( 'user_login', __( 'Username or email address', 'brigade-blocks-addons' ), 'text', 'username', 'lost-password' ) . $wpbb_lost_extra,
	__( 'Email reset link', 'brigade-blocks-addons' ),
	$wpbb_switch( 'login', __( 'Back to log in', 'brigade-blocks-addons' ) )
);

printf(
	'<div %1$s><div class="wpbb-account__inner" id="%2$s">%3$s</div></div>',
	wp_kses_data( get_block_wrapper_attributes(
		array(
			'class' => wpbb_classes(
				array(
					'wpbb-account',
					'is-style-' . wpbb_enum( wpbb_attr( $attributes, 'cardStyle' ), array( 'card', 'plain' ) ),
					'is-fields-' . wpbb_enum( wpbb_attr( $attributes, 'fieldStyle' ), array( 'outline', 'filled', 'underline' ) ),
					! isset( $attributes['buttonFullWidth'] ) || ! empty( $attributes['buttonFullWidth'] ) ? 'has-full-width-button' : '',
				)
			),
		)
	) ),
	esc_attr( $wpbb_id ),
	wp_kses( $wpbb_html, wpbb_allowed_html() )
);
