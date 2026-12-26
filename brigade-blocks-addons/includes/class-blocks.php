<?php
/**
 * Block registry: discovers built blocks per module and registers only the active ones.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Block registry.
 */
class Blocks {

	const CATEGORY = 'brigade-blocks-addons';

	/**
	 * Module registry.
	 *
	 * @var Modules
	 */
	private $modules;

	/**
	 * Settings service.
	 *
	 * @var Settings
	 */
	private $settings;

	/**
	 * Discovered block metadata, keyed by block name.
	 *
	 * @var array|null
	 */
	private $discovered = null;

	/**
	 * Names registered on this request.
	 *
	 * @var string[]
	 */
	private $registered = array();

	/**
	 * Constructor.
	 *
	 * @param Modules  $modules  Module registry.
	 * @param Settings $settings Settings service.
	 */
	public function __construct( Modules $modules, Settings $settings ) {
		$this->modules  = $modules;
		$this->settings = $settings;
	}

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'init', array( $this, 'register_blocks' ) );
		add_filter( 'block_categories_all', array( $this, 'register_category' ), 10, 1 );
		add_filter( 'pre_render_block', array( $this, 'skip_missing_extension_block' ), 10, 2 );
	}

	/**
	 * Render nothing for an extension block (wpbb-pro/*) whose plugin is inactive.
	 *
	 * WordPress would otherwise print the block's saved markup, which for blocks like
	 * Conditional Content is exactly the content that must stay hidden.
	 *
	 * @param string|null $pre   Short-circuit value.
	 * @param array       $block Parsed block.
	 * @return string|null
	 */
	public function skip_missing_extension_block( $pre, $block ) {
		if ( null !== $pre || empty( $block['blockName'] ) || 0 !== strpos( $block['blockName'], 'wpbb-pro/' ) ) {
			return $pre;
		}
		return \WP_Block_Type_Registry::get_instance()->is_registered( $block['blockName'] ) ? $pre : '';
	}

	/**
	 * Add the "Brigade Blocks" inserter category.
	 *
	 * @param array $categories Existing categories.
	 * @return array
	 */
	public function register_category( $categories ) {
		foreach ( $categories as $category ) {
			if ( isset( $category['slug'] ) && self::CATEGORY === $category['slug'] ) {
				return $categories;
			}
		}
		array_unshift(
			$categories,
			array(
				'slug'  => self::CATEGORY,
				'title' => __( 'Brigade Blocks', 'brigade-blocks-addons' ),
				'icon'  => null,
			)
		);
		return $categories;
	}

	/**
	 * Discover every built block of every available module (active or not).
	 *
	 * Child blocks (block.json `parent`, e.g. an accordion item) are included, flagged with
	 * `parent`; they have no toggle of their own and follow their parent block.
	 *
	 * @return array name => { name, title, description, module, dir, parent }
	 */
	public function discover() {
		if ( null !== $this->discovered ) {
			return $this->discovered;
		}
		$this->discovered = array();
		foreach ( $this->modules->all() as $slug => $module ) {
			if ( ! is_dir( $module['path'] ) ) {
				continue;
			}
			$files = glob( trailingslashit( $module['path'] ) . '*/block.json' );
			foreach ( (array) $files as $file ) {
				$meta = wp_json_file_decode( $file, array( 'associative' => true ) );
				if ( ! is_array( $meta ) || empty( $meta['name'] ) ) {
					continue;
				}
				$this->discovered[ $meta['name'] ] = array(
					'name'        => $meta['name'],
					'title'       => isset( $meta['title'] ) ? $meta['title'] : $meta['name'],
					'description' => isset( $meta['description'] ) ? $meta['description'] : '',
					'module'      => $slug,
					'dir'         => dirname( $file ),
					'parent'      => ! empty( $meta['parent'] ) ? (string) reset( $meta['parent'] ) : '',
				);
			}
		}
		ksort( $this->discovered );
		return $this->discovered;
	}

	/**
	 * Blocks that have their own toggle (everything except child blocks).
	 *
	 * @return array
	 */
	public function toggleable() {
		return array_filter(
			$this->discover(),
			static function ( $block ) {
				return '' === $block['parent'];
			}
		);
	}

	/**
	 * Whether a block is enabled by the user (ignores whether its module is active).
	 * Child blocks follow their parent.
	 *
	 * @param string $name Block name.
	 * @return bool
	 */
	public function is_switched_on( $name ) {
		$all = $this->discover();
		if ( ! empty( $all[ $name ]['parent'] ) && $all[ $name ]['parent'] !== $name ) {
			return $this->is_switched_on( $all[ $name ]['parent'] );
		}
		return ! in_array( $name, (array) $this->settings->get( 'disabled_blocks', array() ), true );
	}

	/**
	 * Register blocks of active modules.
	 *
	 * @return void
	 */
	public function register_blocks() {
		foreach ( $this->discover() as $name => $block ) {
			$enabled = $this->modules->is_active( $block['module'] ) && $this->is_switched_on( $name );

			/**
			 * Filter whether a block is registered.
			 *
			 * @param bool   $enabled Whether the block will be registered.
			 * @param string $name    Block name, e.g. "wpbb/icon-box".
			 * @param array  $block   Discovered block data.
			 */
			if ( ! apply_filters( 'wpbb_is_block_enabled', $enabled, $name, $block ) ) {
				continue;
			}
			if ( register_block_type( $block['dir'] ) ) {
				$this->registered[] = $name;
			}
		}
	}

	/**
	 * Names of blocks registered on this request.
	 *
	 * @return string[]
	 */
	public function registered() {
		return $this->registered;
	}
}
