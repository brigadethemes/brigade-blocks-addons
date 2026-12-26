<?php
/**
 * Module registry.
 *
 * A module is a folder under build/modules/<slug>/ holding its blocks, plus an optional
 * PHP bootstrap at includes/modules/<slug>/module.php for AJAX handlers, REST routes and
 * other server-side runtime. Nothing from a disabled module is registered or loaded.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Module registry.
 */
class Modules {

	/**
	 * Settings service.
	 *
	 * @var Settings
	 */
	private $settings;

	/**
	 * Resolved module definitions.
	 *
	 * @var array|null
	 */
	private $modules = null;

	/**
	 * Constructor.
	 *
	 * @param Settings $settings Settings service.
	 */
	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Built-in module definitions. `planned` lists roadmap blocks shown in the settings screen.
	 *
	 * @return array
	 */
	private function definitions() {
		return array(
			'content'            => array(
				'label'       => __( 'Content', 'brigade-blocks-addons' ),
				'description' => __( 'Essential blocks for page content: headings, text, images, icons, buttons, video, maps and embeds.', 'brigade-blocks-addons' ),
				'icon'        => 'layout',
				'planned'     => array(),
			),
			'interactive'        => array(
				'label'       => __( 'Interactive', 'brigade-blocks-addons' ),
				'description' => __( 'Sliders you design yourself, accordions, tabs, content toggles, timelines and process steps.', 'brigade-blocks-addons' ),
				'icon'        => 'layers',
				'planned'     => array(),
			),
			'marketing'          => array(
				'label'       => __( 'Marketing', 'brigade-blocks-addons' ),
				'description' => __( 'Conversion-focused blocks for landing pages and business sites.', 'brigade-blocks-addons' ),
				'icon'        => 'megaphone',
				'planned'     => array( 'Pricing Table', 'Countdown', 'Logo Showcase' ),
			),
			'posts'              => array(
				'label'       => __( 'Posts', 'brigade-blocks-addons' ),
				'description' => __( 'Post grids, lists, masonry, carousels and sliders with AJAX load more and filters; author box and dynamic fields.', 'brigade-blocks-addons' ),
				'icon'        => 'file-text',
				'planned'     => array( 'Post Timeline', 'Archive Posts', 'Search Results', 'Author Posts' ),
			),
			'media'              => array(
				'label'       => __( 'Media', 'brigade-blocks-addons' ),
				'description' => __( 'Galleries (grid, masonry, carousel, slider) with lightbox and filters, before/after comparisons and video galleries.', 'brigade-blocks-addons' ),
				'icon'        => 'image',
				'planned'     => array(),
			),
			'people'             => array(
				'label'       => __( 'People', 'brigade-blocks-addons' ),
				'description' => __( 'Team member cards with social links, and testimonials with ratings in a grid or carousel.', 'brigade-blocks-addons' ),
				'icon'        => 'users',
				'planned'     => array(),
			),
			'navigation'         => array(
				'label'       => __( 'Navigation', 'brigade-blocks-addons' ),
				'description' => __( 'Breadcrumbs with structured data, and a table of contents that builds itself from your headings.', 'brigade-blocks-addons' ),
				'icon'        => 'menu',
				'planned'     => array(),
			),
			'forms'              => array(
				'label'       => __( 'Forms', 'brigade-blocks-addons' ),
				'description' => __( 'Login, registration and lost-password forms that work without reloading, a user profile card, and a styler for Contact Form 7 and WPForms.', 'brigade-blocks-addons' ),
				'icon'        => 'mail',
				'planned'     => array(),
			),
			'woocommerce'        => array(
				'label'       => __( 'WooCommerce', 'brigade-blocks-addons' ),
				'description' => __( 'Products (grid, list, carousel, slider), product categories, product search, add to cart, a mini cart drawer and cart / checkout / account pages.', 'brigade-blocks-addons' ),
				'icon'        => 'cart',
				'requires'    => array(
					'label' => 'WooCommerce',
					'check' => static function () {
						return class_exists( 'WooCommerce' );
					},
				),
				'planned'     => array(),
			),
			'advanced'           => array(
				'label'       => __( 'Advanced', 'brigade-blocks-addons' ),
				'description' => __( 'Advanced Search with live results, and a Taxonomy Filter that links to category, tag and other taxonomy archives.', 'brigade-blocks-addons' ),
				'icon'        => 'code',
				'planned'     => array(),
			),
			'utilities'          => array(
				'label'       => __( 'Utilities', 'brigade-blocks-addons' ),
				'description' => __( 'Social icons for 28 networks, and a WhatsApp chat button with a greeting card.', 'brigade-blocks-addons' ),
				'icon'        => 'sliders',
				'planned'     => array(),
			),
			'data-visualization' => array(
				'label'       => __( 'Data Visualization', 'brigade-blocks-addons' ),
				'description' => __( 'Bar, line, area, pie, doughnut and radar charts (typed in or from a CSV / Google Sheets link), progress rings and gauges, and statistics cards — lightweight SVG with accessible data tables.', 'brigade-blocks-addons' ),
				'icon'        => 'chart',
				'planned'     => array(),
			),
		);
	}

	/**
	 * All modules, resolved. A module is "available" once it ships blocks or a PHP bootstrap.
	 *
	 * @return array
	 */
	public function all() {
		if ( null !== $this->modules ) {
			return $this->modules;
		}

		/**
		 * Filter module definitions. Extensions can add their own modules here; a module's
		 * blocks are discovered from `path` (defaults to build/modules/<slug>).
		 *
		 * @param array $definitions Module definitions keyed by slug.
		 */
		$definitions = apply_filters( 'wpbb_modules', $this->definitions() );

		$this->modules = array();
		foreach ( $definitions as $slug => $module ) {
			$slug   = sanitize_key( $slug );
			$module = wp_parse_args(
				$module,
				array(
					'label'       => $slug,
					'description' => '',
					'icon'        => 'layout',
					'default'     => true,
					'requires'    => null,
					'planned'     => array(),
					'path'        => WPBB_DIR . 'build/modules/' . $slug,
					'bootstrap'   => WPBB_DIR . 'includes/modules/' . $slug . '/module.php',
				)
			);

			$has_blocks       = is_dir( $module['path'] ) && glob( trailingslashit( $module['path'] ) . '*/block.json' );
			$module['status'] = ( $has_blocks || is_readable( $module['bootstrap'] ) ) ? 'available' : 'planned';
			$module['met']    = $this->requirement_met( $module );
			$module['slug']   = $slug;

			$this->modules[ $slug ] = $module;
		}
		return $this->modules;
	}

	/**
	 * Get one module.
	 *
	 * @param string $slug Module slug.
	 * @return array|null
	 */
	public function get( $slug ) {
		$all = $this->all();
		return isset( $all[ $slug ] ) ? $all[ $slug ] : null;
	}

	/**
	 * Whether a third-party requirement is satisfied.
	 *
	 * @param array $module Module definition.
	 * @return bool
	 */
	private function requirement_met( array $module ) {
		if ( empty( $module['requires'] ) || empty( $module['requires']['check'] ) || ! is_callable( $module['requires']['check'] ) ) {
			return true;
		}
		return (bool) call_user_func( $module['requires']['check'] );
	}

	/**
	 * Whether the user switched a module on (ignores availability and requirements).
	 *
	 * @param string $slug Module slug.
	 * @return bool
	 */
	public function is_switched_on( $slug ) {
		$module = $this->get( $slug );
		if ( ! $module ) {
			return false;
		}
		$saved = $this->settings->get( 'modules', array() );
		return array_key_exists( $slug, $saved ) ? (bool) $saved[ $slug ] : (bool) $module['default'];
	}

	/**
	 * Whether a module is active: available, switched on, and its requirements met.
	 *
	 * @param string $slug Module slug.
	 * @return bool
	 */
	public function is_active( $slug ) {
		$module = $this->get( $slug );
		$active = $module && 'available' === $module['status'] && $module['met'] && $this->is_switched_on( $slug );

		/**
		 * Filter whether a module is active.
		 *
		 * @param bool   $active Whether the module is active.
		 * @param string $slug   Module slug.
		 */
		return (bool) apply_filters( 'wpbb_is_module_active', $active, $slug );
	}

	/**
	 * Require the PHP bootstrap of every active module.
	 *
	 * @return void
	 */
	public function load_enabled() {
		foreach ( $this->all() as $slug => $module ) {
			if ( ! $this->is_active( $slug ) ) {
				continue;
			}
			if ( is_readable( $module['bootstrap'] ) ) {
				require_once $module['bootstrap'];
			}

			/**
			 * Fires after an active module has loaded.
			 *
			 * @param array $module Module definition.
			 */
			do_action( 'wpbb_module_loaded_' . $slug, $module );
		}
	}
}
