<?php
/**
 * Small, dependency-free helpers shared by block render templates.
 *
 * @package WPBB
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Access the plugin container.
 *
 * @return \WPBB\Plugin
 */
function wpbb() {
	return \WPBB\Plugin::instance();
}

/**
 * HTML allowed in block output.
 *
 * Everything allowed in post content, plus what Brigade blocks and the blocks
 * nested inside them print: inline SVG (icons, charts), embeds (iframe), form
 * controls (login, search, form plugins), media elements and the ARIA state
 * attributes the interactive blocks rely on. Scripts and style elements are
 * never allowed.
 *
 * @return array kses allowed-HTML array.
 */
function wpbb_allowed_html() {
	static $allowed = null;
	if ( null !== $allowed ) {
		return $allowed;
	}

	$allowed = wp_kses_allowed_html( 'post' );

	$svg_paint = array_fill_keys(
		array( 'class', 'style', 'id', 'fill', 'fill-opacity', 'fill-rule', 'clip-rule', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-opacity', 'stroke-miterlimit', 'opacity', 'transform', 'vector-effect', 'clip-path', 'mask', 'aria-hidden', 'aria-label', 'role', 'focusable' ),
		true
	);
	$svg       = array(
		'svg'            => array( 'xmlns', 'viewbox', 'width', 'height', 'preserveaspectratio', 'x', 'y' ),
		'g'              => array(),
		'defs'           => array(),
		'title'          => array(),
		'desc'           => array(),
		'path'           => array( 'd', 'pathlength' ),
		'circle'         => array( 'cx', 'cy', 'r', 'pathlength' ),
		'ellipse'        => array( 'cx', 'cy', 'rx', 'ry' ),
		'rect'           => array( 'x', 'y', 'width', 'height', 'rx', 'ry' ),
		'line'           => array( 'x1', 'y1', 'x2', 'y2' ),
		'polyline'       => array( 'points' ),
		'polygon'        => array( 'points' ),
		'text'           => array( 'x', 'y', 'dx', 'dy', 'text-anchor', 'dominant-baseline', 'font-size', 'font-weight' ),
		'tspan'          => array( 'x', 'y', 'dx', 'dy' ),
		'lineargradient' => array( 'id', 'x1', 'y1', 'x2', 'y2', 'gradientunits', 'gradienttransform' ),
		'radialgradient' => array( 'id', 'cx', 'cy', 'r', 'fx', 'fy', 'gradientunits' ),
		'stop'           => array( 'offset', 'stop-color', 'stop-opacity' ),
		'clippath'       => array( 'id', 'clippathunits' ),
		'mask'           => array( 'id' ),
	);
	foreach ( $svg as $tag => $attrs ) {
		$allowed[ $tag ] = array_merge( $svg_paint, array_fill_keys( $attrs, true ), array( 'data-*' => true ) );
	}

	$more = array(
		'iframe'   => array( 'src', 'title', 'width', 'height', 'allow', 'allowfullscreen', 'loading', 'frameborder', 'referrerpolicy', 'sandbox', 'name' ),
		'form'     => array( 'action', 'method', 'novalidate', 'autocomplete', 'enctype', 'name', 'target', 'accept-charset' ),
		'input'    => array( 'type', 'name', 'value', 'placeholder', 'checked', 'disabled', 'readonly', 'required', 'autocomplete', 'min', 'max', 'step', 'minlength', 'maxlength', 'pattern', 'inputmode', 'size', 'multiple', 'accept', 'list', 'form', 'spellcheck', 'enterkeyhint', 'autocapitalize', 'autocorrect' ),
		'select'   => array( 'name', 'disabled', 'required', 'multiple', 'autocomplete', 'form', 'size' ),
		'option'   => array( 'value', 'selected', 'disabled', 'label' ),
		'optgroup' => array( 'label', 'disabled' ),
		'textarea' => array( 'name', 'rows', 'cols', 'placeholder', 'disabled', 'readonly', 'required', 'maxlength', 'minlength', 'autocomplete', 'wrap', 'form', 'spellcheck' ),
		'button'   => array( 'type', 'name', 'value', 'disabled', 'form', 'formaction', 'formmethod', 'formnovalidate', 'popovertarget', 'popovertargetaction' ),
		'label'    => array( 'for', 'form' ),
		'fieldset' => array( 'name', 'disabled', 'form' ),
		'legend'   => array(),
		'output'   => array( 'for', 'name', 'form' ),
		'datalist' => array(),
		'progress' => array( 'value', 'max' ),
		'meter'    => array( 'value', 'min', 'max', 'low', 'high', 'optimum' ),
		'video'    => array( 'src', 'poster', 'controls', 'autoplay', 'muted', 'loop', 'playsinline', 'preload', 'width', 'height', 'crossorigin', 'controlslist', 'disablepictureinpicture' ),
		'audio'    => array( 'src', 'controls', 'autoplay', 'muted', 'loop', 'preload', 'crossorigin' ),
		'source'   => array( 'src', 'srcset', 'sizes', 'type', 'media', 'width', 'height' ),
		'track'    => array( 'src', 'kind', 'srclang', 'label', 'default' ),
		'picture'  => array(),
		'noscript' => array(),
		'time'     => array( 'datetime' ),
		'dialog'   => array( 'open' ),
		'details'  => array( 'open', 'name' ),
		'summary'  => array(),
		'bdi'      => array(),
		'bdo'      => array(),
		'wbr'      => array(),
		'data'     => array( 'value' ),
		'img'      => array( 'srcset', 'sizes', 'loading', 'decoding', 'fetchpriority' ),
		'a'        => array( 'target', 'rel', 'download', 'hreflang', 'type', 'referrerpolicy' ),
	);
	foreach ( $more as $tag => $attrs ) {
		$allowed[ $tag ] = array_merge( isset( $allowed[ $tag ] ) ? $allowed[ $tag ] : array(), array_fill_keys( $attrs, true ) );
	}

	// Global attributes on every element: identity, ARIA states and properties,
	// focus and visibility, microdata (FAQ schema) and data-*.
	$global = array_fill_keys(
		array( 'id', 'class', 'style', 'title', 'role', 'lang', 'dir', 'translate', 'spellcheck', 'accesskey', 'hidden', 'inert', 'tabindex', 'popover', 'itemprop', 'itemscope', 'itemtype', 'itemid', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-details', 'aria-hidden', 'aria-controls', 'aria-expanded', 'aria-selected', 'aria-current', 'aria-pressed', 'aria-checked', 'aria-disabled', 'aria-haspopup', 'aria-live', 'aria-atomic', 'aria-busy', 'aria-relevant', 'aria-modal', 'aria-orientation', 'aria-roledescription', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax', 'aria-valuetext', 'aria-invalid', 'aria-required', 'aria-readonly', 'aria-owns', 'aria-posinset', 'aria-setsize', 'aria-level', 'aria-sort', 'aria-keyshortcuts', 'aria-errormessage', 'aria-autocomplete', 'aria-activedescendant', 'aria-multiselectable', 'aria-placeholder', 'aria-colcount', 'aria-colindex', 'aria-rowcount', 'aria-rowindex', 'data-*' ),
		true
	);
	foreach ( $allowed as $tag => $attrs ) {
		$allowed[ $tag ] = array_merge( $global, is_array( $attrs ) ? $attrs : array() );
	}

	// Never allow script or style elements, whatever another plugin added to 'post'.
	unset( $allowed['script'], $allowed['style'] );

	/**
	 * Filter the HTML allowed in Brigade block output.
	 *
	 * @param array $allowed kses allowed-HTML array.
	 */
	$allowed = (array) apply_filters( 'wpbb_allowed_html', $allowed );
	return $allowed;
}

/**
 * Return a value from an attributes array, falling back to a default.
 *
 * @param array  $attributes Block attributes.
 * @param string $key        Attribute key.
 * @param mixed  $fallback   Default value.
 * @return mixed
 */
function wpbb_attr( $attributes, $key, $fallback = '' ) {
	return ( is_array( $attributes ) && isset( $attributes[ $key ] ) && '' !== $attributes[ $key ] ) ? $attributes[ $key ] : $fallback;
}

/**
 * Clamp a value to one entry of an allow-list.
 *
 * @param mixed $value   Candidate value.
 * @param array $allowed Allowed values; the first is the default.
 * @return mixed
 */
function wpbb_enum( $value, array $allowed ) {
	return in_array( $value, $allowed, true ) ? $value : $allowed[0];
}

/**
 * Build a space-separated class string, skipping empty entries.
 *
 * @param array $classes Class names; keys with boolean values are conditional.
 * @return string
 */
function wpbb_classes( array $classes ) {
	$out = array();
	foreach ( $classes as $key => $value ) {
		if ( is_string( $key ) ) {
			if ( $value ) {
				$out[] = $key;
			}
		} elseif ( '' !== (string) $value ) {
			$out[] = $value;
		}
	}
	return implode( ' ', array_map( 'sanitize_html_class', $out ) );
}

/**
 * Build an inline style string from CSS custom properties / declarations.
 * Empty values are skipped; everything else is passed through safecss_filter_attr().
 *
 * @param array $styles Map of property => value.
 * @return string
 */
function wpbb_style( array $styles ) {
	$safe = array();
	foreach ( $styles as $property => $value ) {
		if ( null === $value || '' === $value || false === $value ) {
			continue;
		}
		$value = (string) $value;
		if ( 0 === strpos( $property, '--wpbb-' ) ) {
			// safecss_filter_attr() rejects unknown custom properties, so validate ours with a strict allow-list.
			if ( preg_match( '/^[a-zA-Z0-9#%.,()\s\-+\/]+$/', $value ) ) {
				$safe[] = $property . ':' . $value;
			}
			continue;
		}
		$filtered = safecss_filter_attr( $property . ':' . $value );
		if ( '' !== $filtered ) {
			$safe[] = $filtered;
		}
	}
	return implode( ';', $safe );
}

/**
 * Sanitize a CSS length (px, em, rem, %, vh, vw). Returns '' when invalid.
 *
 * @param mixed $value Candidate length.
 * @return string
 */
function wpbb_css_length( $value ) {
	if ( is_numeric( $value ) ) {
		return $value . 'px';
	}
	$value = trim( (string) $value );
	return preg_match( '/^\d+(\.\d+)?(px|em|rem|%|vh|vw)$/', $value ) ? $value : '';
}

/**
 * Render a bundled icon as inline SVG.
 *
 * @param string $name  Icon slug.
 * @param array  $args  Optional: size (int), class (string), label (string).
 * @return string Safe SVG markup, or '' for unknown icons.
 */
function wpbb_icon( $name, array $args = array() ) {
	return \WPBB\Icons::render( $name, $args );
}

/**
 * Render the shared Dinox icon badge from block attributes
 * (icon, iconStyle, iconShape, iconSize, badgeSize). Mirrors <Badge> in the editor.
 *
 * @param array $attributes Block attributes.
 * @return string
 */
function wpbb_badge( array $attributes ) {
	$icon = wpbb_icon( wpbb_attr( $attributes, 'icon' ), array( 'size' => max( 12, min( 96, (int) wpbb_attr( $attributes, 'iconSize', 24 ) ) ) ) );
	if ( '' === $icon ) {
		return '';
	}
	$style = wpbb_enum( wpbb_attr( $attributes, 'iconStyle' ), array( 'warm', 'cool', 'brand', 'dark', 'outline', 'plain' ) );
	$shape = wpbb_enum( wpbb_attr( $attributes, 'iconShape' ), array( 'circle', 'square' ) );
	$size  = max( 32, min( 160, (int) wpbb_attr( $attributes, 'badgeSize', 56 ) ) );

	return sprintf(
		'<span class="%1$s" style="%2$s">%3$s</span>',
		esc_attr( wpbb_classes( array( 'wpbb-badge', 'is-style-' . $style, 'is-shape-' . $shape ) ) ),
		esc_attr( wpbb_style( array( '--wpbb-badge-size' => $size . 'px' ) ) ),
		$icon
	);
}

/**
 * Render an image from block attributes (id, url, alt, sizeSlug). Prefers the attachment
 * so WordPress adds srcset, sizes, dimensions and lazy loading.
 *
 * @param array $attributes Block attributes.
 * @param array $img_attrs  Extra <img> attributes (class, etc.).
 * @return string
 */
function wpbb_image( array $attributes, array $img_attrs = array() ) {
	$id   = absint( wpbb_attr( $attributes, 'id', 0 ) );
	$size = sanitize_key( wpbb_attr( $attributes, 'sizeSlug', 'large' ) );
	$alt  = isset( $attributes['alt'] ) ? (string) $attributes['alt'] : '';

	if ( $id && wp_attachment_is_image( $id ) ) {
		if ( '' !== $alt ) {
			$img_attrs['alt'] = $alt;
		}
		$html = wp_get_attachment_image( $id, $size, false, $img_attrs );
		if ( '' !== $html ) {
			return $html;
		}
	}

	$url = esc_url( wpbb_attr( $attributes, 'url' ) );
	if ( '' === $url ) {
		return '';
	}
	unset( $img_attrs['alt'], $img_attrs['src'] );
	$extra = '';
	foreach ( $img_attrs as $name => $value ) {
		$extra .= ' ' . sanitize_key( $name ) . '="' . esc_attr( $value ) . '"';
	}
	return '<img src="' . $url . '" alt="' . esc_attr( $alt ) . '" loading="lazy" decoding="async"' . $extra . ' />';
}

/**
 * Build safe attributes for an <a> tag from a link attribute object.
 *
 * @param string $url        URL.
 * @param bool   $new_tab    Open in a new tab.
 * @param bool   $nofollow   Add rel="nofollow".
 * @return string Attribute string beginning with a space, or ''.
 */
function wpbb_link_attrs( $url, $new_tab = false, $nofollow = false ) {
	$url = esc_url( $url );
	if ( '' === $url ) {
		return '';
	}
	$rel = array();
	if ( $new_tab ) {
		$rel[] = 'noopener';
	}
	if ( $nofollow ) {
		$rel[] = 'nofollow';
	}
	$out = ' href="' . $url . '"';
	if ( $new_tab ) {
		$out .= ' target="_blank"';
	}
	if ( $rel ) {
		$out .= ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"';
	}
	return $out;
}

/**
 * Google Maps URLs for an address. Mirrors src/modules/content/google-maps/url.js.
 * Uses the keyless embed endpoint, so no API key is required.
 *
 * @param string $address  Address, place name or "lat,lng".
 * @param int    $zoom     Zoom level 1–21.
 * @param string $map_type roadmap | satellite.
 * @return array{embed: string, directions: string}
 */
function wpbb_google_maps_urls( $address, $zoom = 14, $map_type = 'roadmap' ) {
	return array(
		'embed'      => add_query_arg(
			array(
				'q'      => rawurlencode( $address ),
				'z'      => max( 1, min( 21, (int) $zoom ) ),
				't'      => 'satellite' === $map_type ? 'k' : 'm',
				'output' => 'embed',
			),
			'https://maps.google.com/maps'
		),
		'directions' => 'https://www.google.com/maps/dir/?api=1&destination=' . rawurlencode( $address ),
	);
}

/**
 * Detect a video URL's provider and ID. Mirrors src/modules/content/video/parse.js.
 *
 * @param string $url Video URL.
 * @return array{provider: string, id: string}
 */
function wpbb_parse_video_url( $url ) {
	if ( preg_match( '~(?:youtube(?:-nocookie)?\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})~', $url, $m ) ) {
		return array(
			'provider' => 'youtube',
			'id'       => $m[1],
		);
	}
	if ( preg_match( '~vimeo\.com/(?:video/)?(\d+)~', $url, $m ) ) {
		return array(
			'provider' => 'vimeo',
			'id'       => $m[1],
		);
	}
	if ( preg_match( '~\.(mp4|webm|ogv|ogg|mov|m4v)(\?.*)?$~i', $url ) ) {
		return array(
			'provider' => 'file',
			'id'       => '',
		);
	}
	return array(
		'provider' => '',
		'id'       => '',
	);
}

/**
 * Root attributes that turn a block into a carousel for assets/js/carousel.js, and
 * enqueue the shared carousel script and styles.
 *
 * @param array  $attributes Block attributes (autoplay, autoplayDelay, loop).
 * @param string $label      Accessible name of the carousel region.
 * @return array Attributes for get_block_wrapper_attributes().
 */
function wpbb_carousel_attrs( array $attributes, $label ) {
	wp_enqueue_script( 'wpbb-carousel' );
	wp_enqueue_style( 'wpbb-carousel' );
	return array(
		'data-wpbb-carousel'   => '',
		'role'                 => 'region',
		'aria-roledescription' => __( 'carousel', 'brigade-blocks-addons' ),
		'aria-label'           => $label,
		'data-autoplay'        => ! empty( $attributes['autoplay'] ) ? (string) max( 2000, min( 15000, (int) wpbb_attr( $attributes, 'autoplayDelay', 5000 ) ) ) : '0',
		'data-loop'            => ! isset( $attributes['loop'] ) || ! empty( $attributes['loop'] ) ? '1' : '0',
	);
}

/**
 * Carousel controls (pause, dots, arrows), hidden until assets/js/carousel.js runs so
 * visitors without JavaScript never see dead buttons — the row still scrolls natively.
 *
 * @param array $attributes Block attributes (showArrows, showDots, autoplay).
 * @return string
 */
function wpbb_carousel_controls( array $attributes ) {
	$arrows = ! isset( $attributes['showArrows'] ) || ! empty( $attributes['showArrows'] );
	$dots   = ! isset( $attributes['showDots'] ) || ! empty( $attributes['showDots'] );
	$html   = '<div class="wpbb-carousel__controls" data-wpbb-controls hidden>';
	if ( ! empty( $attributes['autoplay'] ) ) {
		$html .= '<button type="button" class="wpbb-carousel__pause" data-wpbb-pause aria-label="' . esc_attr__( 'Pause autoplay', 'brigade-blocks-addons' ) . '" data-label-play="' . esc_attr__( 'Start autoplay', 'brigade-blocks-addons' ) . '" data-label-pause="' . esc_attr__( 'Pause autoplay', 'brigade-blocks-addons' ) . '"></button>';
	}
	if ( $dots ) {
		/* translators: %d: slide number (filled in by the carousel script). */
		$html .= '<div class="wpbb-carousel__dots" data-wpbb-dots data-label="' . esc_attr__( 'Go to slide %d', 'brigade-blocks-addons' ) . '"></div>';
	}
	if ( $arrows ) {
		$html .= '<div class="wpbb-carousel__arrows">'
			. '<button type="button" class="wpbb-carousel__arrow is-prev" data-wpbb-prev aria-label="' . esc_attr__( 'Previous', 'brigade-blocks-addons' ) . '">' . wpbb_icon( 'arrow-left', array( 'size' => 20 ) ) . '</button>'
			. '<button type="button" class="wpbb-carousel__arrow is-next" data-wpbb-next aria-label="' . esc_attr__( 'Next', 'brigade-blocks-addons' ) . '">' . wpbb_icon( 'arrow-right', array( 'size' => 20 ) ) . '</button>'
			. '</div>';
	}
	return $html . '</div>';
}

/**
 * Load the shared lightbox (assets/js/lightbox.js) for a block that uses it.
 *
 * @return void
 */
function wpbb_lightbox_enqueue() {
	wp_enqueue_script( 'wpbb-lightbox' );
	wp_enqueue_style( 'wpbb-lightbox' );
}
