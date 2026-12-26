<?php
/**
 * Style system — compiler.
 *
 * Turns a block's `wpbbStyle` attribute into scoped CSS rules. Mirrored for the editor
 * preview by src/styles/compiler.js; tests/style-parity checks both produce the same CSS.
 *
 * Data shape (every level optional):
 *   {
 *     t: { <target>: { <state>: { <device>: { <prop>: value } } } },
 *     adv: { hide: [devices], transition: ms, attrs: [ { name, value } ] }
 *   }
 * targets: "root" (the block wrapper) + elements declared in block.json
 *          supports.wpbbStyle.elements; states: normal | hover | focus | active;
 * devices: desktop | tablet | mobile.
 *
 * @package WPBB
 */

namespace WPBB\Styles;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Compiler.
 */
class Compiler {

	const DEVICES = array( 'desktop', 'tablet', 'mobile' );

	/**
	 * Parsed schema.
	 *
	 * @var array|null
	 */
	private static $schema = null;

	/**
	 * Schema (includes/styles/schema.json).
	 *
	 * @return array
	 */
	public static function schema() {
		if ( null === self::$schema ) {
			$schema       = wp_json_file_decode( __DIR__ . '/schema.json', array( 'associative' => true ) );
			self::$schema = is_array( $schema ) ? $schema : array( 'props' => array(), 'states' => array(), 'breakpoints' => array() );
			self::$schema['breakpoints'] = self::breakpoints( self::$schema['breakpoints'] );
		}
		return self::$schema;
	}

	/**
	 * Central breakpoints, filterable once for PHP and the editor (see Assets).
	 *
	 * @param array $defaults { tablet: max px, mobile: max px } from the schema.
	 * @return array
	 */
	private static function breakpoints( $defaults ) {
		/**
		 * Filter the Style & Layout Engine breakpoints (max widths in px). Tablet styles
		 * apply at or below `tablet`, mobile styles at or below `mobile`.
		 *
		 * @param array $breakpoints { tablet: int, mobile: int }.
		 */
		$bp     = (array) apply_filters( 'wpbb_style_breakpoints', $defaults );
		$tablet = isset( $bp['tablet'] ) ? max( 320, min( 2560, (int) $bp['tablet'] ) ) : 1023;
		$mobile = isset( $bp['mobile'] ) ? max( 240, min( $tablet - 1, (int) $bp['mobile'] ) ) : 599;
		return array(
			'tablet' => $tablet,
			'mobile' => $mobile,
		);
	}

	/**
	 * Media query for a device, or '' for desktop (the base).
	 *
	 * @param string $device Device.
	 * @return string
	 */
	public static function media( $device ) {
		$bp = self::schema()['breakpoints'];
		if ( 'tablet' === $device ) {
			return '@media (max-width: ' . (int) $bp['tablet'] . 'px)';
		}
		if ( 'mobile' === $device ) {
			return '@media (max-width: ' . (int) $bp['mobile'] . 'px)';
		}
		return '';
	}

	/**
	 * Normalize a block's style support config.
	 *
	 * @param array $support supports.wpbbStyle from block.json.
	 * @return array target => { selector, states: name => pseudo, host: root|self, overlay: bool }
	 */
	public static function targets( array $support ) {
		$defaults = self::schema()['states'];
		$read     = static function ( $states ) use ( $defaults ) {
			$out = array( 'normal' => '' );
			foreach ( (array) $states as $key => $value ) {
				if ( is_int( $key ) && isset( $defaults[ $value ] ) ) {
					$out[ $value ] = $defaults[ $value ];
				} elseif ( is_string( $key ) && isset( $defaults[ $key ] ) && is_string( $value ) ) {
					$out[ $key ] = $value; // Custom selector, e.g. "active": "[open]".
				}
			}
			return $out;
		};

		$root    = isset( $support['root'] ) && is_array( $support['root'] ) ? $support['root'] : array();
		$targets = array(
			'root' => array(
				'selector' => '',
				'states'   => $read( isset( $root['states'] ) ? $root['states'] : array() ),
				'host'     => 'self',
				'overlay'  => ! empty( $root['overlay'] ),
			),
		);
		foreach ( isset( $support['elements'] ) ? (array) $support['elements'] : array() as $key => $el ) {
			if ( ! preg_match( '/^[a-zA-Z][a-zA-Z0-9]*$/', (string) $key ) || empty( $el['selector'] ) ) {
				continue;
			}
			$targets[ $key ] = array(
				'selector' => (string) $el['selector'],
				'states'   => $read( isset( $el['states'] ) ? $el['states'] : array() ),
				'host'     => isset( $el['stateHost'] ) && 'root' === $el['stateHost'] ? 'root' : 'self',
				'overlay'  => false,
			);
		}
		return $targets;
	}

	/**
	 * Validate a whole style object against the block's targets and the schema.
	 *
	 * @param mixed $style   Raw attribute value.
	 * @param array $targets From targets().
	 * @return array Clean style (same shape), possibly empty.
	 */
	public static function sanitize( $style, array $targets ) {
		$clean = array();
		if ( ! is_array( $style ) ) {
			return $clean;
		}
		$props = self::schema()['props'];

		foreach ( isset( $style['t'] ) && is_array( $style['t'] ) ? $style['t'] : array() as $target => $states ) {
			if ( ! isset( $targets[ $target ] ) || ! is_array( $states ) ) {
				continue;
			}
			foreach ( $states as $state => $devices ) {
				if ( ! isset( $targets[ $target ]['states'][ $state ] ) || ! is_array( $devices ) ) {
					continue;
				}
				foreach ( $devices as $device => $values ) {
					if ( ! in_array( $device, self::DEVICES, true ) || ! is_array( $values ) ) {
						continue;
					}
					foreach ( $values as $prop => $value ) {
						if ( ! isset( $props[ $prop ] ) ) {
							continue;
						}
						$def = $props[ $prop ];
						if ( 'desktop' !== $device && empty( $def['responsive'] ) ) {
							continue;
						}
						if ( 'normal' !== $state && empty( $def['stateful'] ) ) {
							continue;
						}
						$safe = self::sanitize_prop( $def, $value, $state );
						if ( null !== $safe && '' !== $safe && array() !== $safe ) {
							$clean['t'][ $target ][ $state ][ $device ][ $prop ] = $safe;
						}
					}
				}
			}
		}

		if ( isset( $style['adv'] ) && is_array( $style['adv'] ) ) {
			$adv = $style['adv'];
			if ( ! empty( $adv['hide'] ) && is_array( $adv['hide'] ) ) {
				$hide = array_values( array_intersect( self::DEVICES, $adv['hide'] ) );
				if ( $hide ) {
					$clean['adv']['hide'] = $hide;
				}
			}
			if ( isset( $adv['transition'] ) && '' !== $adv['transition'] && is_numeric( $adv['transition'] ) ) {
				$clean['adv']['transition'] = max( 0, min( 2000, (int) $adv['transition'] ) );
			}
			if ( isset( $adv['easing'] ) && '' !== Sanitizer::enum( $adv['easing'], array( 'ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out' ) ) ) {
				$clean['adv']['easing'] = $adv['easing'];
			}
			if ( ! empty( $adv['attrs'] ) && is_array( $adv['attrs'] ) ) {
				foreach ( array_slice( $adv['attrs'], 0, 10 ) as $attr ) {
					$name = isset( $attr['name'] ) ? strtolower( trim( (string) $attr['name'] ) ) : '';
					// Only data-* and a few inert attributes: never event handlers, style, href or src.
					if ( preg_match( '/^data-[a-z0-9-]{1,40}$/', $name ) || in_array( $name, array( 'title', 'aria-label', 'aria-describedby', 'lang', 'dir' ), true ) ) {
						$clean['adv']['attrs'][] = array(
							'name'  => $name,
							'value' => isset( $attr['value'] ) ? substr( (string) $attr['value'], 0, 200 ) : '',
						);
					}
				}
			}
		}
		return $clean;
	}

	/**
	 * Validate one property value.
	 *
	 * @param array  $def   Schema definition.
	 * @param mixed  $value Raw value.
	 * @param string $state State (complex props are reduced in non-normal states).
	 * @return mixed Clean value or '' / array().
	 */
	private static function sanitize_prop( array $def, $value, $state ) {
		$negative = ! empty( $def['negative'] );
		switch ( $def['type'] ) {
			case 'length':
				if ( ! empty( $def['keywords'] ) && is_string( $value ) && in_array( $value, $def['keywords'], true ) ) {
					return $value;
				}
				return Sanitizer::length( $value, $negative );
			case 'color':
				return Sanitizer::color( $value );
			case 'fontFamily':
				return Sanitizer::font_family( $value );
			case 'lineHeight':
				return Sanitizer::line_height( $value );
			case 'enum':
				return Sanitizer::enum( $value, $def['values'] );
			case 'integer':
				return Sanitizer::number( $value, $def['min'], $def['max'], true );
			case 'number':
				return Sanitizer::number( $value, $def['min'], $def['max'] );
			case 'alignSelf':
				return Sanitizer::enum( $value, array( 'left', 'center', 'right' ) );
			case 'box':
				return self::sanitize_sides( $value, $negative );
			case 'radius':
				return self::sanitize_radius( $value );
			case 'border':
				return self::sanitize_border( $value );
			case 'shadow':
				return self::sanitize_shadow( $value );
			case 'background':
				return self::sanitize_background( $value, 'normal' === $state );
			case 'overlay':
				return self::sanitize_overlay( $value );
			case 'transform':
				return self::sanitize_transform( $value );
		}
		return '';
	}

	/**
	 * Transform: translate X/Y (lengths), scale X/Y (0–5), rotate X/Y/Z and skew X/Y (degrees).
	 * Identity parts are dropped, so an untouched control never produces CSS.
	 *
	 * @param mixed $value Value.
	 * @return array
	 */
	private static function sanitize_transform( $value ) {
		if ( ! is_array( $value ) ) {
			return array();
		}
		$out = array();
		foreach ( array( 'translateX', 'translateY' ) as $k ) {
			if ( isset( $value[ $k ] ) ) {
				$v = Sanitizer::length( $value[ $k ], true, false );
				if ( '' !== $v && '0' !== $v && 0.0 !== (float) $v ) {
					$out[ $k ] = $v;
				}
			}
		}
		foreach ( array( 'scaleX', 'scaleY' ) as $k ) {
			if ( isset( $value[ $k ] ) && '' !== $value[ $k ] ) {
				$v = Sanitizer::number( $value[ $k ], 0, 5 );
				if ( '' !== $v && '1' !== $v ) {
					$out[ $k ] = $v;
				}
			}
		}
		$limits = array(
			'rotateX' => 360,
			'rotateY' => 360,
			'rotateZ' => 360,
			'skewX'   => 89,
			'skewY'   => 89,
		);
		foreach ( $limits as $k => $max ) {
			if ( isset( $value[ $k ] ) && '' !== $value[ $k ] ) {
				$v = Sanitizer::number( $value[ $k ], -$max, $max );
				if ( '' !== $v && '0' !== $v ) {
					$out[ $k ] = $v;
				}
			}
		}
		return $out;
	}

	/**
	 * CSS transform function list from a clean transform value.
	 *
	 * @param array $t Clean transform.
	 * @return string
	 */
	public static function transform_css( array $t ) {
		$parts = array();
		if ( isset( $t['translateX'] ) || isset( $t['translateY'] ) ) {
			$parts[] = 'translate(' . ( isset( $t['translateX'] ) ? $t['translateX'] : '0' ) . ', ' . ( isset( $t['translateY'] ) ? $t['translateY'] : '0' ) . ')';
		}
		if ( isset( $t['scaleX'] ) || isset( $t['scaleY'] ) ) {
			$parts[] = 'scale(' . ( isset( $t['scaleX'] ) ? $t['scaleX'] : '1' ) . ', ' . ( isset( $t['scaleY'] ) ? $t['scaleY'] : '1' ) . ')';
		}
		foreach ( array( 'rotateX' => 'rotateX', 'rotateY' => 'rotateY', 'rotateZ' => 'rotate' ) as $k => $fn ) {
			if ( isset( $t[ $k ] ) ) {
				$parts[] = $fn . '(' . $t[ $k ] . 'deg)';
			}
		}
		if ( isset( $t['skewX'] ) || isset( $t['skewY'] ) ) {
			$parts[] = 'skew(' . ( isset( $t['skewX'] ) ? $t['skewX'] : '0' ) . 'deg, ' . ( isset( $t['skewY'] ) ? $t['skewY'] : '0' ) . 'deg)';
		}
		return implode( ' ', $parts );
	}

	/**
	 * Four sides (margin/padding).
	 *
	 * @param mixed $value    { top, right, bottom, left }.
	 * @param bool  $negative Allow negative.
	 * @return array
	 */
	private static function sanitize_sides( $value, $negative ) {
		$out = array();
		foreach ( array( 'top', 'right', 'bottom', 'left' ) as $side ) {
			if ( is_array( $value ) && isset( $value[ $side ] ) ) {
				$v = Sanitizer::length( $value[ $side ], $negative, $negative );
				if ( '' !== $v ) {
					$out[ $side ] = $v;
				}
			}
		}
		return $out;
	}

	/**
	 * Border radius: one value for all corners, or per corner.
	 *
	 * @param mixed $value String or { topLeft, topRight, bottomRight, bottomLeft }.
	 * @return mixed
	 */
	private static function sanitize_radius( $value ) {
		if ( ! is_array( $value ) ) {
			return Sanitizer::length( $value, false, false );
		}
		$out = array();
		foreach ( array( 'topLeft', 'topRight', 'bottomRight', 'bottomLeft' ) as $corner ) {
			if ( isset( $value[ $corner ] ) ) {
				$v = Sanitizer::length( $value[ $corner ], false, false );
				if ( '' !== $v ) {
					$out[ $corner ] = $v;
				}
			}
		}
		return $out;
	}

	/**
	 * Border: { width, style, color } for all sides, or { top: {…}, right: {…}, … }.
	 *
	 * @param mixed $value Value (BorderBoxControl shape).
	 * @return array
	 */
	private static function sanitize_border( $value ) {
		if ( ! is_array( $value ) ) {
			return array();
		}
		$side = static function ( $v ) {
			$o = array();
			if ( ! is_array( $v ) ) {
				return $o;
			}
			if ( isset( $v['width'] ) && '' !== ( $w = Sanitizer::length( $v['width'], false, false ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.Found, Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
				$o['width'] = $w;
			}
			if ( isset( $v['style'] ) && '' !== ( $s = Sanitizer::enum( $v['style'], array( 'solid', 'dashed', 'dotted', 'double', 'none' ) ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.Found, Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
				$o['style'] = $s;
			}
			if ( isset( $v['color'] ) && '' !== ( $c = Sanitizer::color( $v['color'] ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.Found, Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
				$o['color'] = $c;
			}
			return $o;
		};
		$split = array_intersect( array( 'top', 'right', 'bottom', 'left' ), array_keys( $value ) );
		if ( $split ) {
			$out = array();
			foreach ( array( 'top', 'right', 'bottom', 'left' ) as $s ) {
				if ( isset( $value[ $s ] ) ) {
					$v = $side( $value[ $s ] );
					if ( $v ) {
						$out[ $s ] = $v;
					}
				}
			}
			return $out;
		}
		return $side( $value );
	}

	/**
	 * Box shadow: "none" or a list of up to 4 layers.
	 *
	 * @param mixed $value Value.
	 * @return mixed
	 */
	private static function sanitize_shadow( $value ) {
		if ( 'none' === $value ) {
			return 'none';
		}
		if ( ! is_array( $value ) ) {
			return array();
		}
		$out = array();
		foreach ( array_slice( array_values( $value ), 0, 4 ) as $layer ) {
			if ( ! is_array( $layer ) ) {
				continue;
			}
			$color = isset( $layer['color'] ) ? Sanitizer::color( $layer['color'] ) : '';
			if ( '' === $color ) {
				continue;
			}
			$len = static function ( $v ) {
				$l = Sanitizer::length( isset( $v ) ? $v : 0, true, false );
				return '' === $l ? '0' : $l;
			};
			$out[] = array(
				'x'      => $len( isset( $layer['x'] ) ? $layer['x'] : 0 ),
				'y'      => $len( isset( $layer['y'] ) ? $layer['y'] : 0 ),
				'blur'   => $len( isset( $layer['blur'] ) ? abs( (float) $layer['blur'] ) : 0 ),
				'spread' => $len( isset( $layer['spread'] ) ? $layer['spread'] : 0 ),
				'color'  => $color,
				'inset'  => ! empty( $layer['inset'] ),
			);
		}
		return $out;
	}

	/**
	 * Background. In hover/focus/active only the color or gradient may change.
	 *
	 * @param mixed $value  Value.
	 * @param bool  $normal Normal state.
	 * @return array
	 */
	private static function sanitize_background( $value, $normal ) {
		if ( ! is_array( $value ) || empty( $value['type'] ) ) {
			return array();
		}
		$type = Sanitizer::enum( $value['type'], $normal ? array( 'color', 'gradient', 'image', 'none' ) : array( 'color', 'gradient', 'none' ) );
		if ( '' === $type ) {
			return array();
		}
		$out = array( 'type' => $type );
		if ( 'color' === $type ) {
			$out['color'] = Sanitizer::color( isset( $value['color'] ) ? $value['color'] : '' );
			return '' === $out['color'] ? array() : $out;
		}
		if ( 'gradient' === $type ) {
			$out['gradient'] = Sanitizer::gradient( isset( $value['gradient'] ) ? $value['gradient'] : '' );
			return '' === $out['gradient'] ? array() : $out;
		}
		if ( 'image' === $type ) {
			$out['url'] = Sanitizer::image_url( isset( $value['image'] ) ? $value['image'] : array() );
			if ( '' === $out['url'] ) {
				return array();
			}
			$x               = isset( $value['position']['x'] ) ? Sanitizer::number( $value['position']['x'], 0, 1 ) : '0.5';
			$y               = isset( $value['position']['y'] ) ? Sanitizer::number( $value['position']['y'], 0, 1 ) : '0.5';
			$out['position'] = round( (float) $x * 100, 2 ) . '% ' . round( (float) $y * 100, 2 ) . '%';
			$size            = isset( $value['size'] ) ? (string) $value['size'] : 'cover';
			$out['size']     = in_array( $size, array( 'cover', 'contain', 'auto' ), true ) ? $size : ( Sanitizer::length( $size, false, false ) ? Sanitizer::length( $size, false, false ) : 'cover' );
			$out['repeat']   = Sanitizer::enum( isset( $value['repeat'] ) ? $value['repeat'] : 'no-repeat', array( 'no-repeat', 'repeat', 'repeat-x', 'repeat-y' ) );
			$out['attachment'] = Sanitizer::enum( isset( $value['attachment'] ) ? $value['attachment'] : 'scroll', array( 'scroll', 'fixed', 'local' ) );
			$out['color']      = isset( $value['color'] ) ? Sanitizer::color( $value['color'] ) : '';
			return $out;
		}
		return $out; // 'none'.
	}

	/**
	 * Overlay: color or gradient plus opacity.
	 *
	 * @param mixed $value Value.
	 * @return array
	 */
	private static function sanitize_overlay( $value ) {
		if ( ! is_array( $value ) ) {
			return array();
		}
		$out = array();
		if ( ! empty( $value['gradient'] ) && '' !== ( $g = Sanitizer::gradient( $value['gradient'] ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.Found, Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
			$out['gradient'] = $g;
		} elseif ( ! empty( $value['color'] ) && '' !== ( $c = Sanitizer::color( $value['color'] ) ) ) { // phpcs:ignore Generic.CodeAnalysis.AssignmentInCondition.Found, Squiz.PHP.DisallowMultipleAssignments.FoundInControlStructure
			$out['color'] = $c;
		}
		if ( ! $out ) {
			return array();
		}
		$out['opacity'] = isset( $value['opacity'] ) && '' !== $value['opacity'] ? Sanitizer::number( $value['opacity'], 0, 1 ) : '0.5';
		return $out;
	}

	/**
	 * CSS declarations for one state/device of one target.
	 *
	 * @param array $values Clean props.
	 * @return array { decl: property => value, link: [...], linkHover: [...], overlay: [...] }
	 */
	public static function declarations( array $values ) {
		$props = self::schema()['props'];
		$decl  = array();
		$extra = array();

		foreach ( $values as $prop => $value ) {
			$def = $props[ $prop ];
			if ( ! empty( $def['css'] ) ) {
				$decl[ $def['css'] ] = $value;
				continue;
			}
			switch ( $prop ) {
				case 'linkColor':
					$extra['link'] = array( 'color' => $value );
					break;
				case 'linkHoverColor':
					$extra['linkHover'] = array( 'color' => $value );
					break;
				case 'margin':
				case 'padding':
					foreach ( $value as $side => $v ) {
						$decl[ $prop . '-' . $side ] = $v;
					}
					break;
				case 'radius':
					if ( is_string( $value ) ) {
						$decl['border-radius'] = $value;
					} else {
						$map = array(
							'topLeft'     => 'top-left',
							'topRight'    => 'top-right',
							'bottomRight' => 'bottom-right',
							'bottomLeft'  => 'bottom-left',
						);
						foreach ( $value as $corner => $v ) {
							$decl[ 'border-' . $map[ $corner ] . '-radius' ] = $v;
						}
					}
					break;
				case 'border':
					$sides = array_intersect( array( 'top', 'right', 'bottom', 'left' ), array_keys( $value ) );
					if ( $sides ) {
						foreach ( $value as $side => $v ) {
							self::border_side( $decl, 'border-' . $side . '-', $v );
						}
					} else {
						self::border_side( $decl, 'border-', $value );
					}
					break;
				case 'shadow':
					if ( 'none' === $value ) {
						$decl['box-shadow'] = 'none';
					} else {
						$layers = array();
						foreach ( $value as $l ) {
							$layers[] = ( $l['inset'] ? 'inset ' : '' ) . $l['x'] . ' ' . $l['y'] . ' ' . $l['blur'] . ' ' . $l['spread'] . ' ' . $l['color'];
						}
						if ( $layers ) {
							$decl['box-shadow'] = implode( ', ', $layers );
						}
					}
					break;
				case 'background':
					if ( 'none' === $value['type'] ) {
						$decl['background'] = 'none';
					} elseif ( 'color' === $value['type'] ) {
						$decl['background-color'] = $value['color'];
						$decl['background-image'] = 'none';
					} elseif ( 'gradient' === $value['type'] ) {
						$decl['background-image'] = $value['gradient'];
					} elseif ( 'image' === $value['type'] ) {
						if ( '' !== $value['color'] ) {
							$decl['background-color'] = $value['color'];
						}
						$decl['background-image']      = 'url(' . $value['url'] . ')';
						$decl['background-position']   = $value['position'];
						$decl['background-size']       = $value['size'];
						$decl['background-repeat']     = $value['repeat'];
						$decl['background-attachment'] = $value['attachment'];
					}
					break;
				case 'overlay':
					$extra['overlay'] = isset( $value['gradient'] )
						? array( 'background-image' => $value['gradient'], 'opacity' => $value['opacity'] )
						: array( 'background-color' => $value['color'], 'opacity' => $value['opacity'] );
					break;
				case 'alignSelf':
					$decl['margin-left']  = 'left' === $value ? '0' : 'auto';
					$decl['margin-right'] = 'right' === $value ? '0' : 'auto';
					break;
				case 'gridColumns':
					$decl['grid-template-columns'] = 'repeat(' . (int) $value . ', minmax(0, 1fr))';
					break;
				case 'transform':
					if ( $value ) {
						$decl['transform'] = self::transform_css( $value );
					}
					break;
			}
		}
		return array(
			'decl'  => $decl,
			'extra' => $extra,
		);
	}

	/**
	 * Border longhands for one side (or all).
	 *
	 * @param array  $decl   Declarations (by reference).
	 * @param string $prefix "border-" or "border-top-".
	 * @param array  $v      { width, style, color }.
	 * @return void
	 */
	private static function border_side( array &$decl, $prefix, array $v ) {
		if ( isset( $v['width'] ) ) {
			$decl[ $prefix . 'width' ] = $v['width'];
			// A width without a style would be invisible; default to solid.
			$decl[ $prefix . 'style' ] = isset( $v['style'] ) ? $v['style'] : 'solid';
		} elseif ( isset( $v['style'] ) ) {
			$decl[ $prefix . 'style' ] = $v['style'];
		}
		if ( isset( $v['color'] ) ) {
			$decl[ $prefix . 'color' ] = $v['color'];
		}
	}

	/**
	 * Selector for a target in a state.
	 *
	 * @param string $scope  Scope selector (e.g. ".wpbb-s-abc.wpbb-s-abc.wpbb-s-abc").
	 * @param array  $target Target from targets().
	 * @param string $pseudo State pseudo/selector suffix ('' for normal).
	 * @param string $append Extra suffix (e.g. " a", "::before").
	 * @return string
	 */
	public static function selector( $scope, array $target, $pseudo, $append = '' ) {
		// A custom state containing "&" is a template: "&" stands for the element (or the
		// scope, for the root), e.g. ".wpbb-post:hover &" or ":is([open], .is-open) > .x &".
		if ( false !== strpos( $pseudo, '&' ) ) {
			if ( '' === $target['selector'] ) {
				return str_replace( '&', $scope, $pseudo ) . $append;
			}
			$parts = array();
			foreach ( explode( ',', $target['selector'] ) as $el ) {
				$parts[] = $scope . ' ' . str_replace( '&', trim( $el ), $pseudo ) . $append;
			}
			return implode( ', ', $parts );
		}
		if ( '' === $target['selector'] ) {
			// Focus on a container means "something inside has focus".
			$root_pseudo = ':focus-visible' === $pseudo ? ':focus-within' : $pseudo;
			return $scope . $root_pseudo . $append;
		}
		$parts = array();
		foreach ( explode( ',', $target['selector'] ) as $el ) {
			$el = trim( $el );
			if ( 'root' === $target['host'] ) {
				$host_pseudo = ':focus-visible' === $pseudo ? ':focus-within' : $pseudo;
				$parts[]     = $scope . $host_pseudo . ' ' . $el . $append;
			} else {
				$parts[] = $scope . ' ' . $el . $pseudo . $append;
			}
		}
		return implode( ', ', $parts );
	}

	/**
	 * Compile a clean style to style-engine rules.
	 *
	 * @param array  $style   Clean style from sanitize().
	 * @param array  $targets Targets.
	 * @param string $class   Scope class name (without dot).
	 * @return array List of { selector, declarations, rules_group }.
	 */
	public static function rules( array $style, array $targets, $class ) {
		$scope      = str_repeat( '.' . $class, 3 ); // Specificity (0,3,0): beats block defaults without !important.
		$rules      = array();
		$duration   = isset( $style['adv']['transition'] ) ? (int) $style['adv']['transition'] : 200;
		$easing     = isset( $style['adv']['easing'] ) ? $style['adv']['easing'] : 'ease';
		$transition = '';
		if ( $duration > 0 ) {
			// Only the properties states can change — never "all", which is expensive.
			$list = array();
			foreach ( array( 'color', 'background-color', 'border-color', 'box-shadow', 'opacity', 'transform' ) as $prop ) {
				$list[] = $prop . ' ' . $duration . 'ms ' . $easing;
			}
			$transition = implode( ', ', $list );
		}

		foreach ( isset( $style['t'] ) ? $style['t'] : array() as $key => $states ) {
			$target        = $targets[ $key ];
			$has_state_css = count( array_diff( array_keys( $states ), array( 'normal' ) ) ) > 0;

			foreach ( $states as $state => $devices ) {
				$pseudo = $target['states'][ $state ];
				foreach ( $devices as $device => $values ) {
					$compiled = self::declarations( $values );
					$group    = self::media( $device );
					$decl     = $compiled['decl'];

					// Smooth state changes: added to the normal/desktop rule only when states are styled.
					if ( 'normal' === $state && 'desktop' === $device && $has_state_css && '' !== $transition && ! isset( $decl['transition'] ) ) {
						$decl['transition'] = $transition;
					}
					if ( $decl ) {
						$rules[] = self::rule( self::selector( $scope, $target, $pseudo ), $decl, $group );
					}
					if ( isset( $compiled['extra']['link'] ) ) {
						$rules[] = self::rule( self::selector( $scope, $target, $pseudo, ' a' ), $compiled['extra']['link'], $group );
					}
					if ( isset( $compiled['extra']['linkHover'] ) ) {
						$rules[] = self::rule( self::selector( $scope, $target, $pseudo, ' a:hover' ) . ', ' . self::selector( $scope, $target, $pseudo, ' a:focus-visible' ), $compiled['extra']['linkHover'], $group );
					}
					if ( isset( $compiled['extra']['overlay'] ) && $target['overlay'] ) {
						$rules[] = self::rule( self::selector( $scope, $target, $pseudo, '::before' ), $compiled['extra']['overlay'], $group );
					}
				}
			}
		}

		// Responsive visibility.
		if ( ! empty( $style['adv']['hide'] ) ) {
			$bp      = self::schema()['breakpoints'];
			$queries = array(
				'desktop' => '@media (min-width: ' . ( (int) $bp['tablet'] + 1 ) . 'px)',
				'tablet'  => '@media (min-width: ' . ( (int) $bp['mobile'] + 1 ) . 'px) and (max-width: ' . (int) $bp['tablet'] . 'px)',
				'mobile'  => '@media (max-width: ' . (int) $bp['mobile'] . 'px)',
			);
			foreach ( $style['adv']['hide'] as $device ) {
				$rules[] = self::rule( $scope, array( 'display' => 'none !important' ), $queries[ $device ] );
			}
		}
		return $rules;
	}

	/**
	 * One style-engine rule.
	 *
	 * @param string $selector Selector.
	 * @param array  $decl     Declarations.
	 * @param string $group    Media query or ''.
	 * @return array
	 */
	private static function rule( $selector, array $decl, $group ) {
		$rule = array(
			'selector'     => $selector,
			'declarations' => $decl,
		);
		if ( '' !== $group ) {
			$rule['rules_group'] = $group;
		}
		return $rule;
	}

	/**
	 * Rules → CSS text. Mirrors toCss() in src/styles/compiler.js (the parity test compares
	 * the two byte for byte). Values come only from sanitize(), which never lets "<", "{",
	 * "}" or ";" through, and selectors only from block.json, so the text is safe to print
	 * inside a <style> element.
	 *
	 * @param array $rules Rules from rules().
	 * @return string
	 */
	public static function to_css( array $rules ) {
		$css = '';
		foreach ( $rules as $rule ) {
			$body = '';
			foreach ( $rule['declarations'] as $prop => $value ) {
				$body .= $prop . ':' . $value . ';';
			}
			$block = $rule['selector'] . '{' . $body . '}';
			$css  .= isset( $rule['rules_group'] ) ? $rule['rules_group'] . '{' . $block . '}' : $block;
		}
		return $css;
	}

	/**
	 * Whether a clean style uses an overlay on the root (the root then needs the overlay class).
	 *
	 * @param array $style Clean style.
	 * @return bool
	 */
	public static function has_overlay( array $style ) {
		if ( empty( $style['t']['root'] ) ) {
			return false;
		}
		foreach ( $style['t']['root'] as $devices ) {
			foreach ( $devices as $values ) {
				if ( ! empty( $values['overlay'] ) ) {
					return true;
				}
			}
		}
		return false;
	}
}
