<?php
/**
 * Forms module — account endpoints used by the Login Form block when it submits
 * without reloading the page.
 *
 * POST /wp-json/wpbb/v1/account/login          (log, pwd, rememberme, redirect_to)
 * POST /wp-json/wpbb/v1/account/register       (user_login, user_email)
 * POST /wp-json/wpbb/v1/account/lost-password  (user_login)
 *
 * Field names match wp-login.php, so the same form posts there when JavaScript is off
 * and the endpoints stay compatible with plugins that read $_POST (captchas, 2FA,
 * login limiters): everything goes through wp_signon(), register_new_user() and
 * retrieve_password(), which run the same hooks as wp-login.php.
 *
 * Every request carries a nonce. When it is stale (a cached page), the endpoint
 * answers `wpbb_retry` and the form falls back to posting to wp-login.php.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Forms;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Account REST controller.
 */
class Account {

	const NAMESPACE_V1 = 'wpbb/v1';
	const NONCE        = 'wpbb_account';

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public static function register() {
		add_action( 'rest_api_init', array( __CLASS__, 'routes' ) );
	}

	/**
	 * Register routes. Public by design: these are the login, registration and
	 * password-reset forms; each callback verifies the form nonce.
	 *
	 * @return void
	 */
	public static function routes() {
		foreach ( array(
			'login'         => 'login',
			'register'      => 'register_user',
			'lost-password' => 'lost_password',
		) as $route => $callback ) {
			register_rest_route(
				self::NAMESPACE_V1,
				'/account/' . $route,
				array(
					'methods'             => \WP_REST_Server::CREATABLE,
					'callback'            => array( __CLASS__, $callback ),
					'permission_callback' => '__return_true',
				)
			);
		}
	}

	/**
	 * A string field from the request.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @param string           $key     Field name.
	 * @return string
	 */
	private static function field( \WP_REST_Request $request, $key ) {
		$value = $request->get_param( $key );
		return is_string( $value ) ? $value : '';
	}

	/**
	 * Verify the form nonce; null when valid, else a response asking for a retry.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response|null
	 */
	private static function check_nonce( \WP_REST_Request $request ) {
		if ( wp_verify_nonce( self::field( $request, '_wpbb_nonce' ), self::NONCE ) ) {
			return null;
		}
		return self::reply( false, __( 'Your session expired. Please try again.', 'brigade-blocks-addons' ), array( 'code' => 'wpbb_retry' ), 403 );
	}

	/**
	 * JSON reply.
	 *
	 * @param bool   $success Success.
	 * @param string $message Message (may contain basic HTML).
	 * @param array  $extra   Extra fields.
	 * @param int    $status  HTTP status.
	 * @return \WP_REST_Response
	 */
	private static function reply( $success, $message, array $extra = array(), $status = 200 ) {
		$response = new \WP_REST_Response(
			array_merge(
				array(
					'success' => (bool) $success,
					'message' => wp_kses( $message, array( 'strong' => array(), 'a' => array( 'href' => array() ), 'br' => array() ) ),
				),
				$extra
			),
			$status
		);
		$response->header( 'Cache-Control', 'no-store' );
		return $response;
	}

	/**
	 * Safe redirect target on this site (falls back to the home page).
	 *
	 * @param string $url Requested URL.
	 * @return string
	 */
	private static function safe_redirect( $url ) {
		return wp_validate_redirect( esc_url_raw( $url ), home_url( '/' ) );
	}

	/**
	 * Log in.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response
	 */
	public static function login( \WP_REST_Request $request ) {
		$retry = self::check_nonce( $request );
		if ( $retry ) {
			return $retry;
		}
		if ( is_user_logged_in() ) {
			return self::reply( true, __( 'You are already logged in.', 'brigade-blocks-addons' ), array( 'redirect' => self::safe_redirect( self::field( $request, 'redirect_to' ) ) ) );
		}

		$user = wp_signon(
			array(
				'user_login'    => sanitize_text_field( self::field( $request, 'log' ) ),
				'user_password' => self::field( $request, 'pwd' ), // Passwords are never altered.
				'remember'      => '' !== self::field( $request, 'rememberme' ),
			),
			is_ssl()
		);

		if ( is_wp_error( $user ) ) {
			$code = $user->get_error_code();
			// Do not reveal whether the username or the password was wrong.
			if ( in_array( $code, array( 'invalid_username', 'invalid_email', 'incorrect_password', 'invalidcombo' ), true ) ) {
				$message = __( 'The username or password you entered is incorrect.', 'brigade-blocks-addons' );
			} else {
				// Empty fields, and messages from security plugins (lockouts, captchas).
				$message = $user->get_error_message();
			}
			return self::reply( false, $message, array( 'code' => $code ), 200 );
		}

		$requested = self::safe_redirect( self::field( $request, 'redirect_to' ) );
		/** This filter is documented in wp-login.php */
		$redirect = apply_filters( 'login_redirect', $requested, $requested, $user ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core filter, as in wp-login.php.

		return self::reply(
			true,
			__( 'You are now logged in. Redirecting…', 'brigade-blocks-addons' ),
			array( 'redirect' => self::safe_redirect( $redirect ) )
		);
	}

	/**
	 * Register a user (WordPress emails a link to set the password).
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response
	 */
	public static function register_user( \WP_REST_Request $request ) {
		$retry = self::check_nonce( $request );
		if ( $retry ) {
			return $retry;
		}
		if ( ! get_option( 'users_can_register' ) ) {
			return self::reply( false, __( 'User registration is currently not allowed.', 'brigade-blocks-addons' ), array( 'code' => 'registerdisabled' ) );
		}

		$user_id = register_new_user(
			sanitize_user( self::field( $request, 'user_login' ) ),
			sanitize_email( self::field( $request, 'user_email' ) )
		);
		if ( is_wp_error( $user_id ) ) {
			return self::reply( false, implode( '<br>', $user_id->get_error_messages() ), array( 'code' => $user_id->get_error_code() ) );
		}

		return self::reply( true, __( 'Registration complete. Please check your email for a link to set your password.', 'brigade-blocks-addons' ) );
	}

	/**
	 * Email a password reset link.
	 *
	 * @param \WP_REST_Request $request Request.
	 * @return \WP_REST_Response
	 */
	public static function lost_password( \WP_REST_Request $request ) {
		$retry = self::check_nonce( $request );
		if ( $retry ) {
			return $retry;
		}
		$login = sanitize_text_field( self::field( $request, 'user_login' ) );
		if ( '' === trim( $login ) ) {
			return self::reply( false, __( 'Please enter a username or email address.', 'brigade-blocks-addons' ), array( 'code' => 'empty_username' ) );
		}

		$result = retrieve_password( $login );
		$done   = __( 'If an account matches, we have emailed a link to reset the password. Please check your inbox.', 'brigade-blocks-addons' );

		// Unknown accounts get the same answer, so the form cannot be used to find users.
		if ( true === $result || ( is_wp_error( $result ) && in_array( $result->get_error_code(), array( 'invalid_username', 'invalid_email', 'invalidcombo' ), true ) ) ) {
			return self::reply( true, $done );
		}
		return self::reply( false, is_wp_error( $result ) ? $result->get_error_message() : __( 'The email could not be sent.', 'brigade-blocks-addons' ), array( 'code' => is_wp_error( $result ) ? $result->get_error_code() : 'error' ) );
	}
}
