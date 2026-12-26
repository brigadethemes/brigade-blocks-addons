<?php
/**
 * Uninstall: remove plugin options. Post content (blocks) is left untouched.
 *
 * @package WPBB
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'wpbb_settings' );
delete_option( 'wpbb_version' );
