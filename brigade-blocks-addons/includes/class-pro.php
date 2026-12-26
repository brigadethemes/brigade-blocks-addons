<?php
/**
 * Brigade Blocks Addons Pro: what it adds, and whether it is running.
 *
 * Pro is a separate plugin. Its blocks (always named wpbb-pro/*) and modules are
 * registered by Pro through the wpbb_modules filter. While Pro is not running, the
 * settings screen still lists them from the catalogue below, marked PRO and locked,
 * so users can see what Pro includes. No Pro code ships in this plugin.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Pro catalogue and state.
 */
class Pro {

	const TEXT_DOMAIN  = 'brigade-blocks-addons-pro';
	const BLOCK_PREFIX = 'wpbb-pro/';

	// Where "Get Pro" leads.
	const URL = 'https://brigadethemes.github.io/brigade-blocks-addons-pro/';

	/**
	 * Modules and blocks Pro adds, keyed by module slug. A module slug that is also
	 * a free module adds Pro blocks to that module's card instead of a card of its own.
	 *
	 * @return array<string, array>
	 */
	public static function catalogue() {
		$catalogue = array(
			'dynamic-data' => array(
				'label'       => __( 'Dynamic Data', 'brigade-blocks-addons' ),
				'description' => __( 'Loop Builder for custom queries and designs, Dynamic Tags for live values in any text, and Conditional Content for restricting or scheduling content.', 'brigade-blocks-addons' ),
				'icon'        => 'layers',
				'blocks'      => array(
					'wpbb-pro/conditional-content' => array(
						'title'       => __( 'Conditional Content', 'brigade-blocks-addons' ),
						'description' => __( 'Show blocks only to the right visitors, at the right time.', 'brigade-blocks-addons' ),
					),
					'wpbb-pro/loop-builder'        => array(
						'title'       => __( 'Loop Builder', 'brigade-blocks-addons' ),
						'description' => __( 'Query any post type and design each item with blocks.', 'brigade-blocks-addons' ),
					),
				),
			),
			'popups'       => array(
				'label'       => __( 'Popups', 'brigade-blocks-addons' ),
				'description' => __( 'Popup Builder: modals, slide-ins and bars you design with blocks, opened on load, scroll, exit intent or click.', 'brigade-blocks-addons' ),
				'icon'        => 'message',
				'blocks'      => array(
					'wpbb-pro/popup' => array(
						'title'       => __( 'Popup', 'brigade-blocks-addons' ),
						'description' => __( 'A modal, slide-in or bar with any blocks inside.', 'brigade-blocks-addons' ),
					),
				),
			),
			'mega-menu'    => array(
				'label'       => __( 'Mega Menu', 'brigade-blocks-addons' ),
				'description' => __( 'A navigation bar whose items open large panels you design with blocks.', 'brigade-blocks-addons' ),
				'icon'        => 'menu',
				'blocks'      => array(
					'wpbb-pro/mega-menu' => array(
						'title'       => __( 'Mega Menu', 'brigade-blocks-addons' ),
						'description' => __( 'Menu items that open panels of columns, links, images and buttons.', 'brigade-blocks-addons' ),
					),
				),
			),
			'shop-tools'   => array(
				'label'       => __( 'Shop Tools', 'brigade-blocks-addons' ),
				'description' => __( 'Wishlist and Product Compare for WooCommerce.', 'brigade-blocks-addons' ),
				'icon'        => 'cart',
				'blocks'      => array(
					'wpbb-pro/list-button'   => array(
						'title'       => __( 'Wishlist / Compare Button', 'brigade-blocks-addons' ),
						'description' => __( 'Adds a product to the wishlist or the comparison.', 'brigade-blocks-addons' ),
					),
					'wpbb-pro/wishlist'      => array(
						'title'       => __( 'Wishlist', 'brigade-blocks-addons' ),
						'description' => __( 'The products a visitor saved.', 'brigade-blocks-addons' ),
					),
					'wpbb-pro/compare-table' => array(
						'title'       => __( 'Product Comparison', 'brigade-blocks-addons' ),
						'description' => __( 'Up to 4 products side by side.', 'brigade-blocks-addons' ),
					),
				),
			),
		);

		/**
		 * Filter the Pro catalogue shown on the settings screen while Pro is not running.
		 *
		 * @param array $catalogue Module slug => label, description, icon, blocks.
		 */
		return (array) apply_filters( 'wpbb_pro_catalogue', $catalogue );
	}

	/**
	 * Whether a block belongs to Pro.
	 *
	 * @param string $name Block name.
	 * @return bool
	 */
	public static function is_pro_block( $name ) {
		return 0 === strpos( (string) $name, self::BLOCK_PREFIX );
	}

	/**
	 * Whether a module comes from Pro: flagged `pro` by Pro, or a catalogue module
	 * whose blocks live outside this plugin.
	 *
	 * @param string $slug   Module slug.
	 * @param array  $module Resolved module definition.
	 * @return bool
	 */
	public static function is_pro_module( $slug, array $module ) {
		if ( ! empty( $module['pro'] ) ) {
			return true;
		}
		$path = isset( $module['path'] ) ? wp_normalize_path( (string) $module['path'] ) : '';
		return isset( self::catalogue()[ $slug ] ) && '' !== $path && 0 !== strpos( $path, wp_normalize_path( WPBB_DIR ) );
	}

	/**
	 * Pro's state on this site.
	 *
	 * - active:       Pro is running and has added its modules.
	 * - incompatible: Pro is active but did not start (its notice explains why).
	 * - inactive:     Pro is installed but not activated.
	 * - missing:      Pro is not installed.
	 *
	 * @param Modules $modules Module registry.
	 * @return string
	 */
	public static function state( Modules $modules ) {
		foreach ( $modules->all() as $slug => $module ) {
			if ( self::is_pro_module( $slug, $module ) ) {
				return 'active';
			}
		}
		if ( defined( 'WPBB_PRO_VERSION' ) ) {
			return 'incompatible';
		}
		return '' !== self::plugin_file() ? 'inactive' : 'missing';
	}

	/**
	 * Pro's plugin file (relative to the plugins folder), found by its text domain so
	 * a renamed folder still counts. '' when Pro is not installed.
	 *
	 * @return string
	 */
	public static function plugin_file() {
		if ( ! function_exists( 'get_plugins' ) ) {
			require_once ABSPATH . 'wp-admin/includes/plugin.php';
		}
		foreach ( get_plugins() as $file => $data ) {
			if ( isset( $data['TextDomain'] ) && self::TEXT_DOMAIN === $data['TextDomain'] ) {
				return $file;
			}
		}
		return '';
	}

	/**
	 * Where to get Pro.
	 *
	 * @return string
	 */
	public static function url() {
		/**
		 * Filter the "Get Pro" link.
		 *
		 * @param string $url URL of the Pro product page.
		 */
		return (string) apply_filters( 'wpbb_pro_url', self::URL );
	}

	/**
	 * The one action that fixes a locked state, for the current user.
	 *
	 * @param string $state Result of state().
	 * @return array{label: string, url: string, external: bool}|null
	 */
	public static function action( $state ) {
		if ( 'inactive' === $state && current_user_can( 'activate_plugins' ) ) {
			$file = self::plugin_file();
			return array(
				'label'    => __( 'Activate Pro', 'brigade-blocks-addons' ),
				'url'      => wp_nonce_url( admin_url( 'plugins.php?action=activate&plugin=' . rawurlencode( $file ) ), 'activate-plugin_' . $file ),
				'external' => false,
			);
		}
		if ( 'incompatible' === $state && current_user_can( 'update_plugins' ) ) {
			return array(
				'label'    => __( 'Update Pro', 'brigade-blocks-addons' ),
				'url'      => admin_url( 'plugins.php' ),
				'external' => false,
			);
		}
		if ( 'missing' === $state ) {
			return array(
				'label'    => __( 'Get Pro', 'brigade-blocks-addons' ),
				'url'      => self::url(),
				'external' => true,
			);
		}
		return null;
	}
}
