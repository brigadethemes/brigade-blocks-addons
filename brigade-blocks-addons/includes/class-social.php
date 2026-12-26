<?php
/**
 * Social network icons (from WordPress core's Social Icons block, GPL) and the
 * shared icon-link list used by the Social Icons and Team Member blocks.
 *
 * @package WPBB
 */

namespace WPBB;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Social networks.
 */
class Social {

	/**
	 * Network map: slug => { label, viewBox, body, color, text }.
	 *
	 * @var array|null
	 */
	private static $services = null;

	/**
	 * All networks.
	 *
	 * @return array
	 */
	public static function services() {
		if ( null === self::$services ) {
			$services = wp_json_file_decode( WPBB_DIR . 'assets/icons/social.json', array( 'associative' => true ) );

			/**
			 * Filter the social networks. Each entry: slug => [ 'label' => string, 'viewBox' => string,
			 * 'body' => inner SVG markup (filled paths), 'color' => brand background, 'text' => icon colour
			 * on the brand background ]. Markup is passed through a strict SVG allow-list on output.
			 *
			 * @param array $services Networks.
			 */
			self::$services = (array) apply_filters( 'wpbb_social_services', is_array( $services ) ? $services : array() );
		}
		return self::$services;
	}

	/**
	 * One network's icon as inline SVG.
	 *
	 * @param string $slug Network slug.
	 * @param int    $size Pixel size.
	 * @return string
	 */
	public static function icon( $slug, $size = 20 ) {
		$services = self::services();
		if ( ! is_string( $slug ) || empty( $services[ $slug ]['body'] ) ) {
			return '';
		}
		$view_box = isset( $services[ $slug ]['viewBox'] ) && preg_match( '/^[\d.\s-]+$/', $services[ $slug ]['viewBox'] ) ? $services[ $slug ]['viewBox'] : '0 0 24 24';
		$svg      = sprintf(
			'<svg xmlns="http://www.w3.org/2000/svg" viewBox="%1$s" width="%2$d" height="%2$d" fill="currentColor" class="wpbb-social__svg" aria-hidden="true" focusable="false">%3$s</svg>',
			esc_attr( $view_box ),
			absint( $size ),
			$services[ $slug ]['body']
		);
		return wp_kses(
			$svg,
			array(
				'svg'  => array(
					'xmlns'       => true,
					'viewbox'     => true,
					'width'       => true,
					'height'      => true,
					'fill'        => true,
					'class'       => true,
					'aria-hidden' => true,
					'focusable'   => true,
				),
				'path' => array( 'd' => true ),
			)
		);
	}

	/**
	 * Link address for a network: an email address becomes mailto:.
	 *
	 * @param string $service Network slug.
	 * @param string $value   URL or email address.
	 * @return string Escaped URL, or ''.
	 */
	public static function href( $service, $value ) {
		$value = trim( (string) $value );
		if ( '' === $value ) {
			return '';
		}
		if ( 'mail' === $service && is_email( preg_replace( '/^mailto:/i', '', $value ) ) ) {
			return esc_url( 'mailto:' . preg_replace( '/^mailto:/i', '', $value ), array( 'mailto' ) );
		}
		return esc_url( $value, array( 'http', 'https' ) );
	}

	/**
	 * The icon-link list.
	 *
	 * @param array $items Items: [ 'service' => slug, 'url' => string, 'label' => optional text ].
	 * @param array $args  style (brand|dark|tint|outline|plain), shape (circle|rounded|square),
	 *                     size (icon px), labels (bool: show names), new_tab (bool), class (string).
	 * @return string HTML, or '' when no item has a link.
	 */
	public static function render_list( array $items, array $args = array() ) {
		$services = self::services();
		$style    = wpbb_enum( isset( $args['style'] ) ? $args['style'] : '', array( 'brand', 'dark', 'tint', 'outline', 'plain' ) );
		$shape    = wpbb_enum( isset( $args['shape'] ) ? $args['shape'] : '', array( 'circle', 'rounded', 'square' ) );
		$size     = max( 12, min( 64, isset( $args['size'] ) ? (int) $args['size'] : 20 ) );
		$labels   = ! empty( $args['labels'] );
		$new_tab  = ! isset( $args['new_tab'] ) || ! empty( $args['new_tab'] );

		$html = '';
		foreach ( array_slice( $items, 0, 30 ) as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}
			$service = isset( $item['service'] ) ? sanitize_key( $item['service'] ) : '';
			$href    = self::href( $service, isset( $item['url'] ) ? $item['url'] : '' );
			if ( '' === $href || ! isset( $services[ $service ] ) ) {
				continue;
			}
			$name     = isset( $item['label'] ) && '' !== trim( (string) $item['label'] ) ? sanitize_text_field( $item['label'] ) : $services[ $service ]['label'];
			$is_mail  = 0 === strpos( $href, 'mailto:' );
			$external = $new_tab && ! $is_mail;
			$color    = isset( $services[ $service ]['color'] ) && preg_match( '/^#[0-9a-fA-F]{3,8}$/', $services[ $service ]['color'] ) ? $services[ $service ]['color'] : '';
			$text     = isset( $services[ $service ]['text'] ) && preg_match( '/^#[0-9a-fA-F]{3,8}$/', $services[ $service ]['text'] ) ? $services[ $service ]['text'] : '';

			$html .= sprintf(
				'<li class="wpbb-social__item is-service-%1$s"><a class="wpbb-social__link" href="%2$s"%3$s style="%4$s">%5$s%6$s</a></li>',
				esc_attr( $service ),
				$href,
				$external ? ' target="_blank" rel="me noopener noreferrer"' : ( $is_mail ? '' : ' rel="me"' ),
				esc_attr( wpbb_style( array( '--wpbb-social-brand' => $color, '--wpbb-social-on-brand' => $text ) ) ),
				'<span class="wpbb-social__icon">' . self::icon( $service, $size ) . '</span>',
				$labels
					? '<span class="wpbb-social__label">' . esc_html( $name ) . '</span>' . ( $external ? '<span class="wpbb-sr-only"> ' . esc_html__( '(opens in a new tab)', 'brigade-blocks-addons' ) . '</span>' : '' )
					: '<span class="wpbb-sr-only">' . esc_html( $external ? sprintf( /* translators: %s: network name, e.g. Facebook */ __( '%s (opens in a new tab)', 'brigade-blocks-addons' ), $name ) : $name ) . '</span>'
			);
		}
		if ( '' === $html ) {
			return '';
		}

		wp_enqueue_style( 'wpbb-social' );

		return sprintf(
			'<ul class="%1$s" style="%2$s">%3$s</ul>',
			esc_attr(
				wpbb_classes(
					array(
						'wpbb-social',
						'is-style-' . $style,
						'is-shape-' . $shape,
						'has-labels' => $labels,
						isset( $args['class'] ) ? $args['class'] : '',
					)
				)
			),
			esc_attr( wpbb_style( array( '--wpbb-social-size' => $size . 'px' ) ) ),
			$html
		);
	}
}
