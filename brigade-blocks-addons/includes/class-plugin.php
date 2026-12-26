<?php
/**
 * Plugin bootstrap: loads the core services and wires them together.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Main plugin container.
 */
final class Plugin {

	/**
	 * Singleton instance.
	 *
	 * @var Plugin|null
	 */
	private static $instance = null;

	/**
	 * Settings service.
	 *
	 * @var Settings
	 */
	public $settings;

	/**
	 * Module registry.
	 *
	 * @var Modules
	 */
	public $modules;

	/**
	 * Block registry.
	 *
	 * @var Blocks
	 */
	public $blocks;

	/**
	 * Get (and on first call, boot) the plugin.
	 *
	 * @return Plugin
	 */
	public static function instance() {
		if ( null === self::$instance ) {
			self::$instance = new self();
			self::$instance->boot();
		}
		return self::$instance;
	}

	/**
	 * Private constructor — use Plugin::instance().
	 */
	private function __construct() {}

	/**
	 * Load files and start services.
	 *
	 * @return void
	 */
	private function boot() {
		$includes = array(
			'helpers.php',
			'class-icons.php',
			'class-social.php',
			'class-dynamic-values.php',
			'class-pro.php',
			'class-settings.php',
			'class-modules.php',
			'class-assets.php',
			'class-blocks.php',
			'class-upgrader.php',
			'styles/class-sanitizer.php',
			'styles/class-compiler.php',
			'styles/class-support.php',
		);
		foreach ( $includes as $file ) {
			require_once WPBB_DIR . 'includes/' . $file;
		}

		// Translations load automatically from WordPress.org language packs (WP 4.6+).

		$this->settings = new Settings();
		$this->modules  = new Modules( $this->settings );
		$this->blocks   = new Blocks( $this->modules, $this->settings );

		( new Upgrader() )->register();
		Styles\Support::register();
		( new Assets( $this->settings ) )->register();
		$this->settings->register();
		$this->blocks->register();

		// Load PHP bootstraps (AJAX handlers, REST routes…) of enabled modules only.
		add_action( 'init', array( $this->modules, 'load_enabled' ), 1 );

		if ( is_admin() ) {
			require_once WPBB_DIR . 'includes/admin/class-admin.php';
			( new Admin\Admin( $this->settings, $this->modules, $this->blocks ) )->register();
		}

		/**
		 * Fires once Brigade Blocks has booted. Extensions should hook here.
		 *
		 * @param Plugin $plugin The plugin instance.
		 */
		do_action( 'wpbb_loaded', $this );
	}
}
