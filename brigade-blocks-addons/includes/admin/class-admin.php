<?php
/**
 * Admin settings screen: module and block toggles, typography.
 *
 * The Save button posts over AJAX (Admin::ajax_save) and the screen updates in
 * place. Without JavaScript the form falls back to options.php (Settings API).
 * Both paths check a nonce and the manage_options capability; values are cleaned
 * by Settings::sanitize().
 *
 * @package WPBB
 */

namespace WPBB\Admin;

use WPBB\Settings;
use WPBB\Modules;
use WPBB\Blocks;
use WPBB\Pro;
use WPBB\BTDS;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Admin screen.
 */
class Admin {

	const SLUG = 'brigade-blocks-addons';

	const AJAX_ACTION = 'wpbb_save_settings';

	// User documentation.
	const DOCS_URL = 'https://brigadethemes.github.io/brigade-blocks-addons/';

	/**
	 * Settings service.
	 *
	 * @var Settings
	 */
	private $settings;

	/**
	 * Module registry.
	 *
	 * @var Modules
	 */
	private $modules;

	/**
	 * Block registry.
	 *
	 * @var Blocks
	 */
	private $blocks;

	/**
	 * Screen hook suffix.
	 *
	 * @var string
	 */
	private $hook = '';

	/**
	 * Dashboard frame.
	 *
	 * @var BTDS\Kit|null
	 */
	private $kit = null;

	/**
	 * Constructor.
	 *
	 * @param Settings $settings Settings.
	 * @param Modules  $modules  Modules.
	 * @param Blocks   $blocks   Blocks.
	 */
	public function __construct( Settings $settings, Modules $modules, Blocks $blocks ) {
		$this->settings = $settings;
		$this->modules  = $modules;
		$this->blocks   = $blocks;
	}

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_menu', array( $this, 'add_menu' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue' ) );
		add_filter( 'plugin_action_links_' . WPBB_BASENAME, array( $this, 'action_links' ) );
		add_filter( 'plugin_row_meta', array( $this, 'row_meta' ), 10, 2 );
		add_action( 'wp_ajax_' . self::AJAX_ACTION, array( $this, 'ajax_save' ) );
	}

	/**
	 * Add the top-level menu.
	 *
	 * @return void
	 */
	public function add_menu() {
		$this->hook = add_menu_page(
			__( 'Brigade Blocks', 'brigade-blocks-addons' ),
			__( 'Brigade Blocks', 'brigade-blocks-addons' ),
			'manage_options',
			self::SLUG,
			array( $this, 'render' ),
			'dashicons-screenoptions',
			59
		);
	}

	/**
	 * "Settings" link on the Plugins screen.
	 *
	 * @param array $links Links.
	 * @return array
	 */
	public function action_links( $links ) {
		array_unshift(
			$links,
			sprintf(
				'<a href="%s">%s</a>',
				esc_url( admin_url( 'admin.php?page=' . self::SLUG ) ),
				esc_html__( 'Settings', 'brigade-blocks-addons' )
			)
		);
		return $links;
	}

	/**
	 * "Documentation" link under the plugin description on the Plugins screen.
	 *
	 * @param array  $links Links.
	 * @param string $file  Plugin basename.
	 * @return array
	 */
	public function row_meta( $links, $file ) {
		if ( WPBB_BASENAME === $file ) {
			$links[] = sprintf(
				'<a href="%s" target="_blank" rel="noopener noreferrer">%s<span class="screen-reader-text"> %s</span></a>',
				esc_url( self::DOCS_URL ),
				esc_html__( 'Documentation', 'brigade-blocks-addons' ),
				esc_html__( '(opens in a new tab)', 'brigade-blocks-addons' )
			);
		}
		return $links;
	}

	/**
	 * The shared BrigadeThemes dashboard (btds/) with this plugin's name, icon and links.
	 * Loaded on our own screen only.
	 *
	 * @return BTDS\Kit
	 */
	private function kit() {
		if ( null === $this->kit ) {
			require_once WPBB_DIR . 'btds/load.php';
			$this->kit = new BTDS\Kit(
				new BTDS\Identity(
					array(
						'name'     => __( 'Brigade Blocks Addons', 'brigade-blocks-addons' ),
						'author'   => __( 'Brigade Themes', 'brigade-blocks-addons' ),
						'slug'     => self::SLUG,
						'version'  => WPBB_VERSION,
						'icon'     => 'layers',
						'edition'  => 'active' === Pro::state( $this->modules ) ? 'pro' : 'free',
						'home_url' => admin_url( 'admin.php?page=' . self::SLUG ),
						'docs_url' => self::DOCS_URL,
					)
				),
				WPBB_URL . 'btds/'
			);
		}
		return $this->kit;
	}

	/**
	 * Enqueue screen assets on our page only.
	 *
	 * @param string $hook Current screen hook.
	 * @return void
	 */
	public function enqueue( $hook ) {
		if ( $hook !== $this->hook ) {
			return;
		}
		$this->kit()->enqueue();
		wp_enqueue_style( 'wpbb-admin', WPBB_URL . 'assets/css/admin.css', array( BTDS\Kit::handle() ), WPBB_VERSION );
		wp_enqueue_script( 'wpbb-admin', WPBB_URL . 'assets/js/admin.js', array( BTDS\Kit::handle() ), WPBB_VERSION, true );
		wp_localize_script(
			'wpbb-admin',
			'wpbbAdmin',
			array(
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'action'  => self::AJAX_ACTION,
				'nonce'   => wp_create_nonce( self::AJAX_ACTION ),
				'i18n'    => array(
					'saving' => __( 'Saving…', 'brigade-blocks-addons' ),
					'saved'  => __( 'Settings saved.', 'brigade-blocks-addons' ),
					'error'  => __( 'Your changes could not be saved. Please try again.', 'brigade-blocks-addons' ),
				),
			)
		);
	}

	/**
	 * Save the settings form over AJAX and return the updated counts.
	 *
	 * @return void
	 */
	public function ajax_save() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error( array( 'message' => __( 'You are not allowed to change these settings.', 'brigade-blocks-addons' ) ), 403 );
		}
		if ( ! check_ajax_referer( self::AJAX_ACTION, 'nonce', false ) ) {
			wp_send_json_error( array( 'message' => __( 'Your session has expired. Reload the page and try again.', 'brigade-blocks-addons' ) ), 403 );
		}

		// Every posted value is a module slug, a block name, "1" or a typography key:
		// plain text, sanitized here. Settings::sanitize() then keeps only known keys
		// and values (register_setting() runs on admin_init, which admin-ajax.php
		// fires, so update_option() applies it).
		$input = isset( $_POST[ Settings::OPTION ] ) && is_array( $_POST[ Settings::OPTION ] )
			? map_deep( wp_unslash( $_POST[ Settings::OPTION ] ), 'sanitize_text_field' )
			: array();

		update_option( Settings::OPTION, $input );
		$this->settings->flush();

		wp_send_json_success(
			array_merge(
				$this->stats(),
				array( 'message' => __( 'Settings saved.', 'brigade-blocks-addons' ) )
			)
		);
	}

	/**
	 * Counts that change on save: header stats and each module's "x of y blocks on".
	 *
	 * @return array
	 */
	private function stats() {
		$active_modules = 0;
		$active_blocks  = 0;
		$per_module     = array();

		foreach ( $this->modules->all() as $slug => $module ) {
			if ( 'available' !== $module['status'] ) {
				continue;
			}
			$per_module[ $slug ] = array(
				'on'    => 0,
				'total' => 0,
			);
			if ( $this->modules->is_active( $slug ) ) {
				++$active_modules;
			}
		}

		foreach ( $this->blocks->toggleable() as $name => $block ) {
			$slug = $block['module'];
			$on   = $this->blocks->is_switched_on( $name );
			if ( isset( $per_module[ $slug ] ) ) {
				++$per_module[ $slug ]['total'];
				if ( $on ) {
					++$per_module[ $slug ]['on'];
				}
			}
			if ( $on && $this->modules->is_active( $slug ) ) {
				++$active_blocks;
			}
		}

		$labels = array();
		foreach ( $per_module as $slug => $counts ) {
			$labels[ $slug ] = sprintf(
				/* translators: 1: enabled blocks, 2: total blocks */
				__( '%1$d of %2$d blocks on', 'brigade-blocks-addons' ),
				$counts['on'],
				$counts['total']
			);
		}

		return array(
			'activeModules' => $active_modules,
			'activeBlocks'  => $active_blocks,
			'moduleMeta'    => $labels,
		);
	}

	/**
	 * Render the settings screen.
	 *
	 * @return void
	 */
	public function render() {
		if ( ! current_user_can( 'manage_options' ) ) {
			return;
		}

		$modules    = $this->modules->all();
		$discovered = $this->blocks->toggleable();
		$by_module  = array();
		foreach ( $discovered as $name => $block ) {
			$by_module[ $block['module'] ][ $name ] = $block;
		}

		$available     = array_filter(
			$modules,
			static function ( $module ) {
				return 'available' === $module['status'];
			}
		);
		$planned       = array_diff_key( $modules, $available );
		$active_blocks = 0;
		foreach ( $discovered as $name => $block ) {
			if ( $this->modules->is_active( $block['module'] ) && $this->blocks->is_switched_on( $name ) ) {
				++$active_blocks;
			}
		}
		$active_modules = count( array_filter( array_keys( $available ), array( $this->modules, 'is_active' ) ) );
		$planned_blocks = 0;
		foreach ( $modules as $module ) {
			$planned_blocks += count( $module['planned'] );
		}
		$typography = $this->settings->get( 'typography', 'donix' );

		// Pro: badge every Pro module and block; while Pro is not running, list what it
		// adds as locked (catalogue entries that are not installed).
		$pro_state      = Pro::state( $this->modules );
		$pro_action     = Pro::action( $pro_state );
		$pro_modules    = array();
		$locked_modules = array();
		$locked_blocks  = array();
		foreach ( $available as $slug => $module ) {
			if ( Pro::is_pro_module( $slug, $module ) ) {
				$pro_modules[ $slug ] = true;
			}
		}
		if ( 'active' !== $pro_state ) {
			foreach ( Pro::catalogue() as $slug => $entry ) {
				$missing = array_diff_key( isset( $entry['blocks'] ) ? (array) $entry['blocks'] : array(), $discovered );
				if ( isset( $available[ $slug ] ) ) {
					if ( $missing ) {
						$locked_blocks[ $slug ] = $missing;
					}
				} elseif ( ! isset( $modules[ $slug ] ) ) {
					$entry['blocks']         = $missing;
					$locked_modules[ $slug ] = $entry;
				}
			}
		}

		$nav = array(
			$this->nav_item( 'modules', __( 'Modules', 'brigade-blocks-addons' ), 'layers', true ),
			$this->nav_item( 'design', __( 'Design', 'brigade-blocks-addons' ), 'palette' ),
		);
		if ( $planned ) {
			$nav[] = $this->nav_item( 'roadmap', __( 'Roadmap', 'brigade-blocks-addons' ), 'clock' );
		}
		$this->kit()->open(
			array(
				'nav'    => array( array( 'items' => $nav ) ),
				'crumbs' => array( array( 'label' => __( 'Settings', 'brigade-blocks-addons' ) ) ),
				'class'  => 'wpbb-admin',
			)
		);
		include __DIR__ . '/views/settings.php';
		$this->kit()->close();
	}

	/**
	 * One sidebar link to a section of the screen.
	 *
	 * @param string $key     Section id.
	 * @param string $label   Label.
	 * @param string $icon    Icon name in btds/class-btds-icons.php.
	 * @param bool   $current Whether it is the section people start on.
	 * @return array
	 */
	private function nav_item( $key, $label, $icon, $current = false ) {
		return array(
			'key'     => $key,
			'label'   => $label,
			'icon'    => $icon,
			'url'     => '#wpbb-' . $key,
			'current' => $current,
		);
	}
}
