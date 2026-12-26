<?php
namespace WPBB\BTDS;

defined( 'ABSPATH' ) || exit;

/**
 * Who the plugin is: name, logo, colors and links. Every shared component reads it, so one
 * change here restyles every screen.
 *
 * new Identity( array( 'name' => 'Login Brigade', 'slug' => 'login-brigade', 'primary_color' => '#2563EB' ) );
 */
final class Identity {

	const PREFIX = '--BT-BlocksAddons-';

	private $data;

	public function __construct( array $data ) {
		$this->data = array_merge(
			array(
				'name'            => '',
				'author'          => 'BrigadeThemes',
				'slug'            => '',
				'description'     => '',
				'version'         => '',
				'icon'            => 'grid', // An Icons name, used when there is no logo.
				'logo'            => '',     // Image address. Square, at least 64px.
				'primary_color'   => '#2563EB',
				'secondary_color' => '#0F172A',
				'accent_color'    => '#60A5FA',
				'edition'         => '',     // '', 'free' or 'pro'.
				'home_url'        => '',
				'docs_url'        => '',
				'support_url'     => '',
				'feedback_url'    => '',
				'changelog_url'   => '',
				'upgrade_url'     => '',
			),
			$data
		);
		foreach ( array(
			'primary_color'   => '#2563EB',
			'secondary_color' => '#0F172A',
			'accent_color'    => '#60A5FA',
		) as $key => $fallback ) {
			$color              = sanitize_hex_color( (string) $this->data[ $key ] );
			$color              = $color ? $color : $fallback;
			$this->data[ $key ] = strtoupper( 4 === strlen( $color ) ? '#' . $color[1] . $color[1] . $color[2] . $color[2] . $color[3] . $color[3] : $color );
		}
	}

	public function get( $key ) {
		return isset( $this->data[ $key ] ) ? $this->data[ $key ] : '';
	}

	/** The brand tokens for this identity, with text colors chosen by measured contrast. */
	public function tokens() {
		$p = $this->get( 'primary_color' );
		$s = $this->get( 'secondary_color' );
		return array(
			'Brand-Primary'     => $p,
			'Brand-Secondary'   => $s,
			'Brand-Accent'      => $this->get( 'accent_color' ),
			'Brand-OnPrimary'   => self::readable_on( $p ),
			'Brand-OnSecondary' => self::readable_on( $s ),
			'Brand-PrimaryText' => self::as_text( $p ),
		);
	}

	/** CSS that applies the identity. Printed after btds.css. */
	public function css() {
		$rules = '';
		foreach ( $this->tokens() as $name => $value ) {
			$token  = self::PREFIX . $name;
			$rules .= ( '' ? strtolower( $token ) : $token ) . ':' . $value . ';';
		}
		// The dark theme's own text shades have a stronger selector, so they stay in charge there.
		return '[data-btds="BlocksAddons"]{' . $rules . '}';
	}

	/* ---------- Color math (WCAG 2.2) ---------- */

	private static function rgb( $hex ) {
		return array_map( 'hexdec', str_split( ltrim( $hex, '#' ), 2 ) );
	}

	private static function luminance( array $rgb ) {
		$c = array_map(
			function ( $v ) {
				$v /= 255;
				return $v <= 0.04045 ? $v / 12.92 : pow( ( $v + 0.055 ) / 1.055, 2.4 );
			},
			$rgb
		);
		return 0.2126 * $c[0] + 0.7152 * $c[1] + 0.0722 * $c[2];
	}

	public static function contrast( $a, $b ) {
		$l = array( self::luminance( self::rgb( $a ) ), self::luminance( self::rgb( $b ) ) );
		return ( max( $l ) + 0.05 ) / ( min( $l ) + 0.05 );
	}

	/** White or near-black, whichever reads better on the color. White wins when it passes. */
	public static function readable_on( $color ) {
		return self::contrast( '#FFFFFF', $color ) >= 4.5 || self::contrast( '#FFFFFF', $color ) >= self::contrast( '#0F172A', $color ) ? '#FFFFFF' : '#0F172A';
	}

	/** The color darkened step by step until it reads as text, also on its own tint. */
	public static function as_text( $color ) {
		for ( $i = 0; $i <= 40; $i++ ) {
			$keep = 1 - $i * 0.025;
			$rgb  = array_map(
				function ( $v ) use ( $keep ) {
					return (int) round( $v * $keep );
				},
				self::rgb( $color )
			);
			$tint = array_map(
				function ( $v ) {
					return (int) round( $v * 0.12 + 255 * 0.88 );
				},
				self::rgb( $color )
			);
			$hex  = vsprintf( '#%02X%02X%02X', $rgb );
			if ( self::contrast( $hex, vsprintf( '#%02X%02X%02X', $tint ) ) >= 5 ) {
				return $hex;
			}
		}
		return '#0F172A';
	}
}
