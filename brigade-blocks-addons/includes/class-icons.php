<?php
/**
 * Bundled line-icon set, shared with the editor via assets/icons/icons.json.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Icon library.
 */
class Icons {

	/**
	 * Icon map: slug => { label, body }.
	 *
	 * @var array|null
	 */
	private static $icons = null;

	/**
	 * All icons.
	 *
	 * @return array
	 */
	public static function all() {
		if ( null === self::$icons ) {
			$icons = wp_json_file_decode( WPBB_DIR . 'assets/icons/icons.json', array( 'associative' => true ) );

			/**
			 * Filter the icon library. Each entry: slug => [ 'label' => string, 'body' => inner SVG markup
			 * for a 24×24 stroke icon ]. Markup is passed through a strict SVG allow-list on output.
			 *
			 * @param array $icons Icons.
			 */
			self::$icons = (array) apply_filters( 'wpbb_icons', is_array( $icons ) ? $icons : array() );
		}
		return self::$icons;
	}

	/**
	 * Whether an icon exists.
	 *
	 * @param string $name Icon slug.
	 * @return bool
	 */
	public static function exists( $name ) {
		$icons = self::all();
		return is_string( $name ) && isset( $icons[ $name ]['body'] );
	}

	/**
	 * Allowed SVG markup.
	 *
	 * @return array
	 */
	private static function allowed_svg() {
		$shape = array(
			'd'      => true,
			'cx'     => true,
			'cy'     => true,
			'r'      => true,
			'x'      => true,
			'y'      => true,
			'x1'     => true,
			'x2'     => true,
			'y1'     => true,
			'y2'     => true,
			'rx'     => true,
			'width'  => true,
			'height' => true,
			'points' => true,
		);
		return array(
			'svg'      => array(
				'xmlns'           => true,
				'viewbox'         => true,
				'width'           => true,
				'height'          => true,
				'fill'            => true,
				'stroke'          => true,
				'stroke-width'    => true,
				'stroke-linecap'  => true,
				'stroke-linejoin' => true,
				'class'           => true,
				'aria-hidden'     => true,
				'focusable'       => true,
				'role'            => true,
				'aria-label'      => true,
			),
			'path'     => $shape,
			'circle'   => $shape,
			'rect'     => $shape,
			'line'     => $shape,
			'polyline' => $shape,
			'polygon'  => $shape,
			'title'    => array(),
		);
	}

	/**
	 * Render an icon.
	 *
	 * @param string $name Icon slug.
	 * @param array  $args size (int px), class (string), label (string: makes the icon non-decorative).
	 * @return string
	 */
	public static function render( $name, array $args = array() ) {
		if ( ! self::exists( $name ) ) {
			return '';
		}
		$icons = self::all();
		$size  = isset( $args['size'] ) ? absint( $args['size'] ) : 24;
		$class = trim( 'wpbb-icon ' . ( isset( $args['class'] ) ? $args['class'] : '' ) );
		$label = isset( $args['label'] ) ? (string) $args['label'] : '';

		$a11y = '' === $label
			? ' aria-hidden="true" focusable="false"'
			: ' role="img" aria-label="' . esc_attr( $label ) . '"';

		$svg = sprintf(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="%1$d" height="%1$d" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="%2$s"%3$s>%4$s</svg>',
			$size,
			esc_attr( $class ),
			$a11y,
			$icons[ $name ]['body']
		);

		return wp_kses( $svg, self::allowed_svg() );
	}
}
