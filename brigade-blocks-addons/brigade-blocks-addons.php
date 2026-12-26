<?php
/**
 * Plugin Name:       Brigade Blocks Addons
 * Description:       Modular blocks for the native WordPress Block Editor — layout containers, content, interactive, marketing and post blocks with in-depth styling. Enable only the modules you need.
 * Version:           1.2.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Brigade Themes
 * Author URI:        https://profiles.wordpress.org/brigadethemes/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       brigade-blocks-addons
 * Domain Path:       /languages
 *
 * @package WPBB
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WPBB_VERSION', '1.2.0' );
// Version of the extension API (wpbb_modules, the editor kit, extension hooks).
// Raised only when a change could break an extension such as Brigade Blocks Addons Pro.
define( 'WPBB_API_VERSION', 1 );
define( 'WPBB_FILE', __FILE__ );
define( 'WPBB_DIR', plugin_dir_path( __FILE__ ) );
define( 'WPBB_URL', plugin_dir_url( __FILE__ ) );
define( 'WPBB_BASENAME', plugin_basename( __FILE__ ) );
define( 'WPBB_MIN_WP', '6.5' );

/**
 * Boot on plugins_loaded so other plugins and themes can hook our filters,
 * and so third-party dependencies (WooCommerce, form plugins) are detectable.
 *
 * @return void
 */
function wpbb_init() {
	if ( version_compare( get_bloginfo( 'version' ), WPBB_MIN_WP, '<' ) ) {
		add_action( 'admin_notices', 'wpbb_wp_version_notice' );
		return;
	}
	require_once WPBB_DIR . 'includes/class-plugin.php';
	\WPBB\Plugin::instance();
}
add_action( 'plugins_loaded', 'wpbb_init' );

/**
 * Admin notice for unsupported WordPress versions.
 *
 * @return void
 */
function wpbb_wp_version_notice() {
	printf(
		'<div class="notice notice-error"><p>%s</p></div>',
		esc_html(
			sprintf(
				/* translators: %s: minimum WordPress version */
				__( 'Brigade Blocks Addons requires WordPress %s or higher.', 'brigade-blocks-addons' ),
				WPBB_MIN_WP
			)
		)
	);
}

/**
 * Store the installed version on activation so upgrades can run migrations.
 *
 * @return void
 */
function wpbb_activate() {
	if ( false === get_option( 'wpbb_version' ) ) {
		add_option( 'wpbb_version', WPBB_VERSION );
	}
}
register_activation_hook( __FILE__, 'wpbb_activate' );
