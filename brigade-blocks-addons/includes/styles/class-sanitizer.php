<?php
/**
 * Style system — value validators.
 *
 * Every value in a block's `wpbbStyle` attribute is untrusted (it comes from post content).
 * Nothing reaches CSS unless it passes one of these strict allow-list checks; anything
 * else is dropped. src/styles/sanitize.js mirrors these rules for the editor preview.
 *
 * @package WPBB
 */

namespace WPBB\Styles;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Validators. All methods return a safe CSS value, or '' when the input is rejected.
 */
class Sanitizer {

	const UNITS = 'px|em|rem|%|vh|vw|svh|dvh|vmin|vmax|ch';

	/**
	 * Convert core's "var:preset|type|slug" shorthand to a CSS custom property.
	 *
	 * @param string $value Value.
	 * @return string
	 */
	public static function preset_var( $value ) {
		if ( preg_match( '/^var:preset\|([a-z0-9-]+)\|([a-z0-9-]+)$/', $value, $m ) ) {
			return 'var(--wp--preset--' . $m[1] . '--' . $m[2] . ')';
		}
		return $value;
	}

	/**
	 * Whether a value is a safe reference to a theme preset or a plugin token.
	 *
	 * @param string $value Value.
	 * @param string $type  Preset type (color, spacing, font-size, gradient, font-family, shadow) or '' for any.
	 * @return bool
	 */
	public static function is_var( $value, $type = '' ) {
		$type = '' === $type ? '[a-z0-9-]+' : preg_quote( $type, '/' );
		return (bool) preg_match( '/^var\(--wp--preset--' . $type . '--[a-z0-9-]+\)$/', $value )
			|| (bool) preg_match( '/^var\(--wpbb-[a-z0-9-]+\)$/', $value );
	}

	/**
	 * CSS length: number (treated as px), number + unit, "auto" (optional), or a preset var.
	 *
	 * @param mixed $value    Value.
	 * @param bool  $negative Allow negative values.
	 * @param bool  $auto     Allow "auto".
	 * @return string
	 */
	public static function length( $value, $negative = false, $auto = true ) {
		if ( is_int( $value ) || is_float( $value ) ) {
			$value = $value . 'px';
		}
		if ( ! is_string( $value ) ) {
			return '';
		}
		$value = self::preset_var( trim( $value ) );
		if ( '' === $value || strlen( $value ) > 60 ) {
			return '';
		}
		if ( $auto && 'auto' === $value ) {
			return 'auto';
		}
		if ( self::is_var( $value ) ) {
			return $value;
		}
		$sign = $negative ? '-?' : '';
		if ( preg_match( '/^' . $sign . '(\d+(\.\d+)?|\.\d+)(' . self::UNITS . ')$/', $value ) ) {
			return $value;
		}
		// Unitless: 0 stays 0, anything else is pixels.
		if ( preg_match( '/^' . $sign . '(\d+(\.\d+)?|\.\d+)$/', $value ) ) {
			return 0.0 === (float) $value ? '0' : $value . 'px';
		}
		return '';
	}

	/**
	 * CSS color: hex, rgb[a](), hsl[a](), a few keywords, or a preset/plugin var.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	public static function color( $value ) {
		if ( ! is_string( $value ) ) {
			return '';
		}
		$value = self::preset_var( trim( $value ) );
		if ( '' === $value || strlen( $value ) > 80 ) {
			return '';
		}
		if ( preg_match( '/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $value ) ) {
			return $value;
		}
		if ( preg_match( '/^(rgb|rgba|hsl|hsla)\(\s*[0-9.%\s,\/-]+\)$/i', $value ) ) {
			// Core's CSS filter rejects functional colours outside gradients, so store them as hex.
			return self::functional_to_hex( $value );
		}
		if ( in_array( strtolower( $value ), array( 'transparent', 'currentcolor', 'inherit' ), true ) ) {
			return strtolower( $value );
		}
		return self::is_var( $value ) ? $value : '';
	}

	/**
	 * rgb()/rgba()/hsl()/hsla() → #rrggbb or #rrggbbaa. Returns '' when unparsable.
	 * Mirrored by functionalToHex() in src/styles/sanitize.js.
	 *
	 * @param string $value Functional colour.
	 * @return string
	 */
	public static function functional_to_hex( $value ) {
		if ( ! preg_match( '/^(rgba?|hsla?)\((.*)\)$/i', trim( $value ), $m ) ) {
			return '';
		}
		$parts = preg_split( '/[\s,\/]+/', trim( $m[2] ) );
		if ( count( $parts ) < 3 || count( $parts ) > 4 ) {
			return '';
		}
		$num   = static function ( $v, $scale ) {
			return '%' === substr( $v, -1 ) ? (float) $v / 100 * $scale : (float) $v;
		};
		$alpha = isset( $parts[3] ) ? max( 0, min( 1, $num( $parts[3], 1 ) ) ) : 1;

		if ( 0 === stripos( $m[1], 'rgb' ) ) {
			$rgb = array( $num( $parts[0], 255 ), $num( $parts[1], 255 ), $num( $parts[2], 255 ) );
		} else {
			$h   = fmod( fmod( (float) $parts[0], 360 ) + 360, 360 ) / 360;
			$s   = max( 0, min( 1, (float) $parts[1] / 100 ) );
			$l   = max( 0, min( 1, (float) $parts[2] / 100 ) );
			$q   = $l < 0.5 ? $l * ( 1 + $s ) : $l + $s - $l * $s;
			$p   = 2 * $l - $q;
			$hue = static function ( $t ) use ( $p, $q ) {
				$t = $t < 0 ? $t + 1 : ( $t > 1 ? $t - 1 : $t );
				if ( $t < 1 / 6 ) {
					return $p + ( $q - $p ) * 6 * $t;
				}
				if ( $t < 1 / 2 ) {
					return $q;
				}
				if ( $t < 2 / 3 ) {
					return $p + ( $q - $p ) * ( 2 / 3 - $t ) * 6;
				}
				return $p;
			};
			$rgb = $s <= 0 ? array( $l * 255, $l * 255, $l * 255 ) : array( $hue( $h + 1 / 3 ) * 255, $hue( $h ) * 255, $hue( $h - 1 / 3 ) * 255 );
		}

		$hex = '#';
		foreach ( $rgb as $c ) {
			$hex .= sprintf( '%02x', (int) round( max( 0, min( 255, $c ) ) ) );
		}
		if ( $alpha < 1 ) {
			$hex .= sprintf( '%02x', (int) round( $alpha * 255 ) );
		}
		return $hex;
	}

	/**
	 * CSS gradient (linear/radial/conic, optionally repeating) or a gradient preset var.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	public static function gradient( $value ) {
		if ( ! is_string( $value ) ) {
			return '';
		}
		$value = self::preset_var( trim( $value ) );
		if ( self::is_var( $value, 'gradient' ) ) {
			return $value;
		}
		if ( strlen( $value ) > 600 || ! preg_match( '/^(repeating-)?(linear|radial|conic)-gradient\([a-z0-9#%.,()\s\-]+\)$/i', $value ) ) {
			return '';
		}
		// Parentheses must balance, so the value cannot close the declaration early.
		$depth = 0;
		foreach ( str_split( $value ) as $char ) {
			$depth += ( '(' === $char ) - ( ')' === $char );
			if ( $depth < 0 ) {
				return '';
			}
		}
		return 0 === $depth ? $value : '';
	}

	/**
	 * Font family stack or preset var.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	public static function font_family( $value ) {
		if ( ! is_string( $value ) ) {
			return '';
		}
		$value = self::preset_var( trim( $value ) );
		if ( self::is_var( $value, 'font-family' ) || self::is_var( $value ) ) {
			return $value;
		}
		return preg_match( '/^[A-Za-z0-9 ,"\'\-]{1,200}$/', $value ) ? $value : '';
	}

	/**
	 * Line height: unitless 0.5–5, a length, or a preset var.
	 *
	 * @param mixed $value Value.
	 * @return string
	 */
	public static function line_height( $value ) {
		if ( is_numeric( $value ) && (float) $value >= 0.5 && (float) $value <= 5 ) {
			return (string) ( 0 + $value );
		}
		return self::length( $value, false, false );
	}

	/**
	 * Enum.
	 *
	 * @param mixed $value   Value.
	 * @param array $allowed Allowed values.
	 * @return string
	 */
	public static function enum( $value, array $allowed ) {
		return in_array( (string) $value, $allowed, true ) ? (string) $value : '';
	}

	/**
	 * Clamped number (returned as a string).
	 *
	 * @param mixed $value Value.
	 * @param float $min   Min.
	 * @param float $max   Max.
	 * @param bool  $int   Integer only.
	 * @return string
	 */
	public static function number( $value, $min, $max, $int = false ) {
		if ( ! is_numeric( $value ) ) {
			return '';
		}
		$num = max( $min, min( $max, $int ? (int) $value : (float) $value ) );
		return (string) ( $int ? (int) $num : round( $num, 3 ) );
	}

	/**
	 * Image URL: from an attachment ID when given (preferred), else an http(s) URL.
	 *
	 * @param mixed $image { id, url }.
	 * @return string
	 */
	public static function image_url( $image ) {
		if ( ! is_array( $image ) ) {
			return '';
		}
		if ( ! empty( $image['id'] ) && wp_attachment_is_image( (int) $image['id'] ) ) {
			$url = wp_get_attachment_image_url( (int) $image['id'], 'full' );
			if ( $url ) {
				return esc_url_raw( $url );
			}
		}
		$url = isset( $image['url'] ) ? esc_url_raw( (string) $image['url'], array( 'http', 'https' ) ) : '';
		// Characters that could break out of url("") are never valid here.
		return ( '' !== $url && ! preg_match( '/["\'()\\\\\s]/', $url ) ) ? $url : '';
	}
}
