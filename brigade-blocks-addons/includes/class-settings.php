<?php
/**
 * Plugin settings: storage, defaults and sanitization.
 *
 * Stored as a single option so a site upgrade never has to touch more than one row.
 * Blocks are stored as a *deny* list: a block added in a future release is enabled
 * by default and never silently switched off for existing users.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Settings service.
 */
class Settings {

	const OPTION = 'wpbb_settings';
	const GROUP  = 'wpbb_settings_group';

	/**
	 * Cached, merged settings.
	 *
	 * @var array|null
	 */
	private $cache = null;

	/**
	 * Hook the option into the Settings API.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_init', array( $this, 'register_setting' ) );
		add_action( 'update_option_' . self::OPTION, array( $this, 'flush' ) );
		add_action( 'add_option_' . self::OPTION, array( $this, 'flush' ) );
	}

	/**
	 * Register with the Settings API (handles nonce + capability on options.php).
	 *
	 * @return void
	 */
	public function register_setting() {
		register_setting(
			self::GROUP,
			self::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( $this, 'sanitize' ),
				'default'           => $this->defaults(),
				'show_in_rest'      => false,
			)
		);
	}

	/**
	 * Default settings.
	 *
	 * @return array
	 */
	public function defaults() {
		return array(
			'modules'         => array(), // slug => bool; missing slugs fall back to the module's own default.
			'disabled_blocks' => array(),
			'typography'      => 'donix', // 'donix' loads the bundled Urbanist face, 'theme' inherits the theme font.
		);
	}

	/**
	 * Get all settings merged over defaults.
	 *
	 * @return array
	 */
	public function all() {
		if ( null === $this->cache ) {
			$stored      = get_option( self::OPTION, array() );
			$this->cache = wp_parse_args( is_array( $stored ) ? $stored : array(), $this->defaults() );
		}
		return $this->cache;
	}

	/**
	 * Get a single setting.
	 *
	 * @param string $key      Setting key.
	 * @param mixed  $fallback Fallback.
	 * @return mixed
	 */
	public function get( $key, $fallback = null ) {
		$all = $this->all();
		return array_key_exists( $key, $all ) ? $all[ $key ] : $fallback;
	}

	/**
	 * Drop the in-memory cache after the option changes.
	 *
	 * @return void
	 */
	public function flush() {
		$this->cache = null;
	}

	/**
	 * Sanitize the whole option. Unknown keys are discarded.
	 *
	 * @param mixed $input Raw input.
	 * @return array
	 */
	public function sanitize( $input ) {
		$input  = is_array( $input ) ? $input : array();
		$plugin = Plugin::instance();
		$clean  = $this->defaults();

		// Modules: only known slugs, stored as booleans. Unchecked boxes are absent from POST, so
		// every registered module is written explicitly.
		$posted_modules = isset( $input['modules'] ) && is_array( $input['modules'] ) ? $input['modules'] : array();
		$all_modules    = $plugin->modules->all();
		foreach ( $all_modules as $slug => $module ) {
			if ( 'available' !== $module['status'] ) {
				continue;
			}
			$clean['modules'][ $slug ] = ! empty( $posted_modules[ $slug ] );
		}
		// Keep the switch of a module that is not loaded right now (for example a Pro
		// module while Pro is inactive), so saving never resets it.
		$stored = $this->all();
		foreach ( (array) $stored['modules'] as $slug => $on ) {
			$slug = sanitize_key( $slug );
			if ( '' !== $slug && ! isset( $all_modules[ $slug ] ) ) {
				$clean['modules'][ $slug ] = (bool) $on;
			}
		}

		$known_blocks = array_keys( $plugin->blocks->toggleable() );
		if ( isset( $input['enabled_blocks'] ) || isset( $input['wpbb_form'] ) ) {
			// Settings form: it posts the *enabled* blocks; store the complement as the deny list.
			$posted_blocks = isset( $input['enabled_blocks'] ) && is_array( $input['enabled_blocks'] ) ? array_map( 'strval', $input['enabled_blocks'] ) : array();
			$clean['disabled_blocks'] = array_values( array_diff( $known_blocks, $posted_blocks ) );
			// Blocks that are not installed right now (Pro blocks while Pro is inactive)
			// are not on the form: keep whatever was stored for them.
			foreach ( (array) $stored['disabled_blocks'] as $name ) {
				if ( is_string( $name ) && ! in_array( $name, $known_blocks, true ) && preg_match( '#^[a-z0-9-]+/[a-z0-9-]+$#', $name ) ) {
					$clean['disabled_blocks'][] = $name;
				}
			}
		} elseif ( isset( $input['disabled_blocks'] ) && is_array( $input['disabled_blocks'] ) ) {
			// Programmatic update_option() with the stored shape. Keep names of blocks that may
			// belong to a module that is not built yet, as long as they look like block names.
			foreach ( $input['disabled_blocks'] as $name ) {
				if ( is_string( $name ) && preg_match( '#^[a-z0-9-]+/[a-z0-9-]+$#', $name ) ) {
					$clean['disabled_blocks'][] = $name;
				}
			}
		}

		$typography          = isset( $input['typography'] ) ? sanitize_key( $input['typography'] ) : 'donix';
		$clean['typography'] = in_array( $typography, array( 'donix', 'theme' ), true ) ? $typography : 'donix';

		return $clean;
	}
}
