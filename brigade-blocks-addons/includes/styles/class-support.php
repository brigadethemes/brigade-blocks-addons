<?php
/**
 * Style & Layout Engine — block support.
 *
 * Blocks opt in with `supports.wpbbStyle` in block.json:
 *
 *   "wpbbStyle": {
 *     "root":     { "groups": [ "@container" ], "states": [ "hover" ], "overlay": true },
 *     "elements": {
 *       "link": { "label": "Button", "selector": ".wpbb-button__link",
 *                 "groups": [ "@control" ], "states": [ "hover", "focus", "active" ] }
 *     }
 *   }
 *
 * This class then:
 * - adds the `wpbbStyle` attribute (and the legacy core-support attributes, so content
 *   saved before the engine keeps validating);
 * - on render, validates the style, compiles scoped CSS and adds a deterministic class
 *   to the block wrapper. Blocks with identical styles share one set of rules; blocks
 *   without styles produce no CSS and no class.
 *
 * Any other block (core or third-party) placed inside a Brigade Blocks Container gets
 * the same attribute, limited to flex-item, sizing and visibility settings (CONTEXT_GROUPS).
 *
 * CSS output: the engine prints one scoped stylesheet itself — in the head for block
 * themes (their content renders before wp_head), in the footer for classic themes —
 * because core's CSS filter cannot express transforms. Every value has already passed
 * the engine's own strict allow-list validators (Sanitizer), which is the security
 * boundary for this output.
 *
 * @package WPBB
 */

namespace WPBB\Styles;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Block support.
 */
class Support {

	const HANDLE = 'wpbb-style-engine';

	/**
	 * Scope classes already compiled this request.
	 *
	 * @var array<string, true>
	 */
	private static $queued = array();

	/**
	 * CSS waiting to be printed.
	 *
	 * @var string
	 */
	private static $pending = '';

	/**
	 * Printed stylesheets so far (0 = none; 1 = head; 2+ = late).
	 *
	 * @var int
	 */
	private static $printed = 0;

	/**
	 * Root groups every block may use when it sits in a container (flex-item and sizing
	 * settings). Always allowed when compiling, so a block keeps its settings wherever it
	 * renders. Mirrors CONTEXT_GROUPS in src/styles/utils.js.
	 *
	 * @var array
	 */
	const CONTEXT_GROUPS = array( 'child', 'dimensions' );

	/**
	 * Hook registration.
	 *
	 * @return void
	 */
	public static function register() {
		add_filter( 'register_block_type_args', array( __CLASS__, 'add_attributes' ), 10, 2 );
		add_filter( 'render_block', array( __CLASS__, 'render' ), 20, 3 );
		add_action( 'wp_enqueue_scripts', array( __CLASS__, 'print_pending' ), 20 );
		add_action( 'wp_footer', array( __CLASS__, 'print_pending' ), 1 );
	}

	/**
	 * Style support config of a block type, or null.
	 *
	 * @param string $name Block name.
	 * @return array|null
	 */
	public static function config( $name ) {
		$type = \WP_Block_Type_Registry::get_instance()->get_registered( $name );
		return ( $type && isset( $type->supports['wpbbStyle'] ) && is_array( $type->supports['wpbbStyle'] ) ) ? $type->supports['wpbbStyle'] : null;
	}

	/**
	 * Add the style attribute to every block (child-item settings work for any block inside
	 * a container), plus the legacy attributes for blocks that opt in fully.
	 *
	 * @param array  $args Block type args.
	 * @param string $name Block name.
	 * @return array
	 */
	public static function add_attributes( $args, $name ) {
		$args['attributes'] = isset( $args['attributes'] ) ? $args['attributes'] : array();
		if ( ! isset( $args['attributes']['wpbbStyle'] ) ) {
			$args['attributes']['wpbbStyle'] = array( 'type' => 'object' );
		}
		if ( empty( $args['supports']['wpbbStyle'] ) ) {
			return $args;
		}

		// Written by core supports this block used before the engine; kept readable so
		// existing content is converted on render instead of being lost.
		$legacy = array(
			'style'           => 'object',
			'textColor'       => 'string',
			'backgroundColor' => 'string',
			'gradient'        => 'string',
			'fontSize'        => 'string',
			'fontFamily'      => 'string',
		);
		foreach ( $legacy as $attr => $type ) {
			if ( ! isset( $args['attributes'][ $attr ] ) ) {
				$args['attributes'][ $attr ] = array( 'type' => $type );
			}
		}
		return $args;
	}

	/**
	 * Convert values written by core block supports (spacing, color, typography) into the
	 * equivalent root style, so content saved before the engine renders unchanged.
	 *
	 * @param array $attrs Block attributes.
	 * @return array Props for t.root.normal.desktop.
	 */
	public static function legacy_props( array $attrs ) {
		$props = array();
		$style = isset( $attrs['style'] ) && is_array( $attrs['style'] ) ? $attrs['style'] : array();

		foreach ( array( 'margin', 'padding' ) as $box ) {
			if ( ! empty( $style['spacing'][ $box ] ) && is_array( $style['spacing'][ $box ] ) ) {
				$props[ $box ] = $style['spacing'][ $box ];
			}
		}
		if ( ! empty( $attrs['textColor'] ) ) {
			$props['color'] = 'var(--wp--preset--color--' . sanitize_key( $attrs['textColor'] ) . ')';
		} elseif ( ! empty( $style['color']['text'] ) ) {
			$props['color'] = $style['color']['text'];
		}
		if ( ! empty( $attrs['backgroundColor'] ) ) {
			$props['background'] = array( 'type' => 'color', 'color' => 'var(--wp--preset--color--' . sanitize_key( $attrs['backgroundColor'] ) . ')' );
		} elseif ( ! empty( $style['color']['background'] ) ) {
			$props['background'] = array( 'type' => 'color', 'color' => $style['color']['background'] );
		}
		if ( ! empty( $attrs['gradient'] ) ) {
			$props['background'] = array( 'type' => 'gradient', 'gradient' => 'var(--wp--preset--gradient--' . sanitize_key( $attrs['gradient'] ) . ')' );
		} elseif ( ! empty( $style['color']['gradient'] ) ) {
			$props['background'] = array( 'type' => 'gradient', 'gradient' => $style['color']['gradient'] );
		}
		if ( ! empty( $style['elements']['link']['color']['text'] ) ) {
			$props['linkColor'] = $style['elements']['link']['color']['text'];
		}
		if ( ! empty( $attrs['fontSize'] ) ) {
			$props['fontSize'] = 'var(--wp--preset--font-size--' . sanitize_key( $attrs['fontSize'] ) . ')';
		} elseif ( ! empty( $style['typography']['fontSize'] ) ) {
			$props['fontSize'] = $style['typography']['fontSize'];
		}
		if ( ! empty( $style['typography']['lineHeight'] ) ) {
			$props['lineHeight'] = $style['typography']['lineHeight'];
		}
		if ( ! empty( $attrs['fontFamily'] ) ) {
			$props['fontFamily'] = 'var(--wp--preset--font-family--' . sanitize_key( $attrs['fontFamily'] ) . ')';
		}
		return $props;
	}

	/**
	 * Clean style for a block: the saved style with legacy values filled in underneath.
	 *
	 * @param array $attrs   Block attributes.
	 * @param array $targets Targets.
	 * @return array
	 */
	public static function style_for( array $attrs, array $targets ) {
		$style  = isset( $attrs['wpbbStyle'] ) && is_array( $attrs['wpbbStyle'] ) ? $attrs['wpbbStyle'] : array();
		$legacy = self::legacy_props( $attrs );
		if ( $legacy ) {
			$current                                = isset( $style['t']['root']['normal']['desktop'] ) && is_array( $style['t']['root']['normal']['desktop'] ) ? $style['t']['root']['normal']['desktop'] : array();
			$style['t']['root']['normal']['desktop'] = array_merge( $legacy, $current ); // Saved values win.
		}
		return Compiler::sanitize( $style, $targets );
	}

	/**
	 * A block that doesn't opt in may only use the context groups and responsive
	 * visibility: no transitions, easing or custom attributes.
	 *
	 * @param array $style Clean style.
	 * @return array
	 */
	private static function restrict_foreign( array $style ) {
		$hide = isset( $style['adv']['hide'] ) ? $style['adv']['hide'] : array();
		unset( $style['adv'] );
		if ( $hide ) {
			$style['adv']['hide'] = $hide;
		}
		return $style;
	}

	/**
	 * Add the scope class + attributes to the wrapper and queue the CSS.
	 *
	 * @param string    $content Rendered block.
	 * @param array     $parsed  Parsed block.
	 * @param \WP_Block $block   Block instance.
	 * @return string
	 */
	public static function render( $content, $parsed, $block = null ) {
		if ( '' === trim( (string) $content ) || empty( $parsed['blockName'] ) ) {
			return $content;
		}
		$attrs  = isset( $parsed['attrs'] ) ? (array) $parsed['attrs'] : array();
		$config = self::config( $parsed['blockName'] );
		$own    = null !== $config;
		if ( ! $own ) {
			if ( empty( $attrs['wpbbStyle'] ) ) {
				return $content; // The common case for every non-plugin block: no work at all.
			}
			$config = array( 'root' => array( 'label' => '' ) );
		}
		$config['root']['groups'] = array_merge( isset( $config['root']['groups'] ) ? (array) $config['root']['groups'] : array(), self::CONTEXT_GROUPS );

		$targets = Compiler::targets( $config );
		$style   = $own ? self::style_for( $attrs, $targets ) : self::restrict_foreign( Compiler::sanitize( $attrs['wpbbStyle'], $targets ) );
		if ( ! $style ) {
			return $content;
		}

		$class = 'wpbb-s-' . substr( md5( $parsed['blockName'] . wp_json_encode( $style ) ), 0, 10 );
		self::queue( $class, $style, $targets );

		$tags = new \WP_HTML_Tag_Processor( $content );
		if ( ! $tags->next_tag() ) {
			return $content;
		}
		$tags->add_class( $class );
		if ( $own && Compiler::has_overlay( $style ) && ! empty( $config['root']['overlay'] ) ) {
			$tags->add_class( 'wpbb-has-overlay' );
		}
		foreach ( isset( $style['adv']['attrs'] ) ? $style['adv']['attrs'] : array() as $attr ) {
			if ( null === $tags->get_attribute( $attr['name'] ) ) { // Never override the block's own attributes.
				$tags->set_attribute( $attr['name'], $attr['value'] );
			}
		}
		return $tags->get_updated_html();
	}

	/**
	 * Compile CSS for a class once per request.
	 *
	 * @param string $class   Scope class.
	 * @param array  $style   Clean style.
	 * @param array  $targets Targets.
	 * @return void
	 */
	private static function queue( $class, array $style, array $targets ) {
		if ( isset( self::$queued[ $class ] ) ) {
			return;
		}
		self::$queued[ $class ] = true;
		self::$pending         .= Compiler::to_css( Compiler::rules( $style, $targets, $class ) );
	}

	/**
	 * Print CSS compiled so far: in the head (block themes render content before
	 * wp_head), and again in the footer for anything rendered later (classic themes,
	 * widgets). Nothing is printed on pages without styled blocks.
	 *
	 * @return void
	 */
	public static function print_pending() {
		if ( '' === self::$pending ) {
			return;
		}
		$handle = 0 === self::$printed ? self::HANDLE : self::HANDLE . '-' . self::$printed;
		++self::$printed;
		wp_register_style( $handle, false, array(), WPBB_VERSION );
		wp_enqueue_style( $handle ); // In the footer, WordPress prints it with the late styles.
		wp_add_inline_style( $handle, self::$pending );
		self::$pending = '';
	}
}
