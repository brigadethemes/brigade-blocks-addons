<?php
/**
 * Shared assets: Dinox design tokens and the bundled Urbanist font.
 *
 * Both are only *registered* here. Every block lists `wpbb-tokens` as a style in its
 * block.json, so WordPress enqueues them only on pages that actually render a
 * Brigade Blocks block.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Asset registration.
 */
class Assets {

	/**
	 * Settings service.
	 *
	 * @var Settings
	 */
	private $settings;

	/**
	 * Constructor.
	 *
	 * @param Settings $settings Settings service.
	 */
	public function __construct( Settings $settings ) {
		$this->settings = $settings;
	}

	/**
	 * Hook registration — before blocks register on init:10.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'init', array( $this, 'register_assets' ), 5 );
		add_action( 'enqueue_block_editor_assets', array( $this, 'enqueue_style_system' ) );
	}

	/**
	 * Register the shared style handles.
	 *
	 * @return void
	 */
	public function register_assets() {
		self::jsx_runtime( wp_scripts() );

		$use_donix_type = 'donix' === $this->settings->get( 'typography', 'donix' );
		$deps           = array();

		if ( $use_donix_type ) {
			wp_register_style( 'wpbb-fonts', WPBB_URL . 'assets/css/fonts.css', array(), WPBB_VERSION );
			$deps[] = 'wpbb-fonts';
		}

		wp_register_style( 'wpbb-tokens', WPBB_URL . 'assets/css/tokens.css', $deps, WPBB_VERSION );

		if ( ! $use_donix_type ) {
			wp_add_inline_style( 'wpbb-tokens', ':root{--wpbb-font-family:inherit;}' );
		}

		// Shared carousel (Posts, Gallery, Video Gallery): enqueued by wpbb_carousel_attrs().
		wp_register_script( 'wpbb-carousel', WPBB_URL . 'assets/js/carousel.js', array(), WPBB_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
		wp_register_style( 'wpbb-carousel', WPBB_URL . 'assets/css/carousel.css', array( 'wpbb-tokens' ), WPBB_VERSION );

		// Shared social icon list (Social Icons, Team Member): enqueued by Social::render_list().
		wp_register_style( 'wpbb-social', WPBB_URL . 'assets/css/social.css', array( 'wpbb-tokens' ), WPBB_VERSION );

		// Shared lightbox (Gallery, Video Gallery): enqueued by wpbb_lightbox_enqueue().
		wp_register_script( 'wpbb-lightbox', WPBB_URL . 'assets/js/lightbox.js', array(), WPBB_VERSION, array( 'in_footer' => true, 'strategy' => 'defer' ) );
		wp_add_inline_script(
			'wpbb-lightbox',
			'window.wpbbLightboxL10n = ' . wp_json_encode(
				array(
					'dialog'  => __( 'Media viewer', 'brigade-blocks-addons' ),
					'close'   => __( 'Close', 'brigade-blocks-addons' ),
					'prev'    => __( 'Previous', 'brigade-blocks-addons' ),
					'next'    => __( 'Next', 'brigade-blocks-addons' ),
					/* translators: 1: current item number, 2: total number of items */
					'counter' => __( '%1$d / %2$d', 'brigade-blocks-addons' ),
				)
			) . ';',
			'before'
		);
		wp_register_style( 'wpbb-lightbox', WPBB_URL . 'assets/css/lightbox.css', array( 'wpbb-tokens' ), WPBB_VERSION );

		// Shared inspector-control styles, listed as editorStyle by each block.
		wp_register_style( 'wpbb-editor', WPBB_URL . 'assets/css/editor.css', array(), WPBB_VERSION );

		// Shared inspector components for extensions (window.wpbb.editor); loads only
		// when an extension's editor script depends on it.
		$kit = WPBB_DIR . 'build/editor-kit/index.asset.php';
		if ( file_exists( $kit ) ) {
			$asset = include $kit;
			wp_register_script( 'wpbb-editor-kit', WPBB_URL . 'build/editor-kit/index.js', $asset['dependencies'], $asset['version'], true );
			wp_set_script_translations( 'wpbb-editor-kit', 'brigade-blocks-addons', WPBB_DIR . 'languages' );
		}
	}

	/**
	 * The compiled editor scripts need 'react-jsx-runtime', which WordPress has since 6.6.
	 * Without it WordPress 6.5 silently skips those scripts and no block appears in the
	 * editor, so give them a small stand-in.
	 *
	 * @param \WP_Scripts $scripts Script registry.
	 * @return void
	 */
	private static function jsx_runtime( $scripts ) {
		if ( $scripts->query( 'react-jsx-runtime', 'registered' ) ) {
			return;
		}
		$scripts->add( 'react-jsx-runtime', false, array( 'react' ), WPBB_VERSION );
		$scripts->add_inline_script(
			'react-jsx-runtime',
			'(function(R){function p(o,k){return undefined===k?o:Object.assign({},o,{key:k});}'
			. 'window.ReactJSXRuntime={Fragment:R.Fragment,jsx:function(t,o,k){return R.createElement(t,p(o,k));},'
			. 'jsxs:function(t,o,k){var a=p(o,k),c=o.children;a=Object.assign({},a);delete a.children;return R.createElement.apply(R,[t,a].concat(c));}};})(window.React);'
		);
	}

	/**
	 * Editor UI of the style system (Styles tab controls + live preview).
	 *
	 * @return void
	 */
	public function enqueue_style_system() {
		$asset_file = WPBB_DIR . 'build/styles/index.asset.php';
		if ( ! file_exists( $asset_file ) ) {
			return;
		}
		$asset = include $asset_file;
		// In the head: its attribute filter must run before the editor registers blocks.
		wp_enqueue_script( 'wpbb-style-system', WPBB_URL . 'build/styles/index.js', $asset['dependencies'], $asset['version'], false );
		// Central breakpoints (filterable with wpbb_style_breakpoints) shared with the editor.
		$schema = \WPBB\Styles\Compiler::schema();
		wp_add_inline_script(
			'wpbb-style-system',
			'window.wpbbStyleConfig = ' . wp_json_encode( array( 'breakpoints' => $schema['breakpoints'] ) ) . ';',
			'before'
		);
		wp_set_script_translations( 'wpbb-style-system', 'brigade-blocks-addons', WPBB_DIR . 'languages' );
		if ( file_exists( WPBB_DIR . 'build/styles/index.css' ) ) {
			wp_enqueue_style( 'wpbb-style-system', WPBB_URL . 'build/styles/index.css', array( 'wp-components' ), $asset['version'] );
		}
	}
}
