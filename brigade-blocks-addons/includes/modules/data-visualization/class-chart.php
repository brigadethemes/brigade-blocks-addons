<?php
/**
 * Data Visualization module — chart renderer.
 *
 * Charts are built on the server, with no charting library:
 * - bar / horizontal bar / line / area: shapes in an SVG stretched to the plot
 *   (viewBox 0 0 1000 1000, preserveAspectRatio="none", non-scaling strokes), and
 *   text — axis labels, value labels, points — as HTML positioned in percent, so
 *   text stays crisp and readable at any width;
 * - pie / doughnut: an SVG circle per slice (stroke-dasharray), legend in HTML.
 * Every chart includes a visually hidden data table for screen readers. view.js
 * only adds tooltips and the entrance animation.
 *
 * @package WPBB
 */

namespace WPBB\Modules\DataVisualization;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Chart renderer.
 */
class Chart {

	const TYPES        = array( 'bar', 'bar-horizontal', 'line', 'area', 'pie', 'doughnut', 'radar' );
	const MAX_LABELS   = 60;
	const MAX_DATASETS = 8;

	/**
	 * Attribute defaults (mirrors block.json).
	 *
	 * @return array
	 */
	public static function defaults() {
		return array(
			'chartType'    => 'bar',
			'labels'       => array(),
			'datasets'     => array(),
			'title'        => '',
			'caption'      => '',
			'height'       => 320,
			'stacked'      => false,
			'smooth'       => true,
			'showPoints'   => true,
			'showValues'   => false,
			'showLegend'   => true,
			'showGrid'     => true,
			'beginAtZero'  => true,
			'valuePrefix'  => '',
			'valueSuffix'  => '',
			'centerLabel'  => 'total',
			'centerText'   => '',
			'animate'      => true,
			'dataSource'   => 'manual',
			'sourceUrl'    => '',
			'cacheMinutes' => 60,
		);
	}

	/**
	 * Validate attributes.
	 *
	 * @param array $raw Block attributes.
	 * @return array
	 */
	public static function normalize( $raw ) {
		$raw = is_array( $raw ) ? $raw : array();
		$a   = wp_parse_args( array_intersect_key( $raw, self::defaults() ), self::defaults() );

		$a['chartType'] = wpbb_enum( $a['chartType'], self::TYPES );
		$a['labels']    = array_slice( array_map( array( __CLASS__, 'text' ), array_values( (array) $a['labels'] ) ), 0, self::MAX_LABELS );
		$count          = count( $a['labels'] );

		$datasets = array();
		foreach ( array_slice( array_values( (array) $a['datasets'] ), 0, self::MAX_DATASETS ) as $set ) {
			if ( ! is_array( $set ) ) {
				continue;
			}
			$values = array();
			for ( $i = 0; $i < $count; $i++ ) {
				$value    = isset( $set['values'][ $i ] ) ? $set['values'][ $i ] : null;
				$values[] = is_numeric( $value ) ? (float) $value : null; // null = no data.
			}
			$datasets[] = array(
				'label'  => self::text( isset( $set['label'] ) ? $set['label'] : '' ),
				'color'  => isset( $set['color'] ) ? (string) sanitize_hex_color( $set['color'] ) : '',
				'values' => $values,
			);
		}
		$a['datasets'] = $datasets;

		$a['title']        = self::text( $a['title'] );
		$a['caption']      = self::text( $a['caption'] );
		$a['height']       = max( 160, min( 800, (int) $a['height'] ) );
		$a['valuePrefix']  = self::text( $a['valuePrefix'], 10 );
		$a['valueSuffix']  = self::text( $a['valueSuffix'], 10 );
		$a['centerLabel']  = wpbb_enum( $a['centerLabel'], array( 'total', 'none', 'custom' ) );
		$a['centerText']   = self::text( $a['centerText'], 40 );
		$a['dataSource']   = wpbb_enum( $a['dataSource'], array( 'manual', 'url' ) );
		$a['sourceUrl']    = esc_url_raw( (string) $a['sourceUrl'], array( 'http', 'https' ) );
		$a['cacheMinutes'] = max( 5, min( 1440, (int) $a['cacheMinutes'] ) );
		foreach ( array( 'stacked', 'smooth', 'showPoints', 'showValues', 'showLegend', 'showGrid', 'beginAtZero', 'animate' ) as $flag ) {
			$a[ $flag ] = (bool) $a[ $flag ];
		}
		return $a;
	}

	/**
	 * Plain text, trimmed and capped.
	 *
	 * @param mixed $value Value.
	 * @param int   $max   Maximum length.
	 * @return string
	 */
	private static function text( $value, $max = 80 ) {
		$value = is_scalar( $value ) ? trim( wp_strip_all_tags( (string) $value ) ) : '';
		return function_exists( 'mb_substr' ) ? mb_substr( $value, 0, $max ) : substr( $value, 0, $max );
	}

	/**
	 * Colour of series (or slice) $i: its own colour, else the palette.
	 *
	 * @param int    $i     Index.
	 * @param string $color Chosen colour ('' for palette).
	 * @return string CSS colour.
	 */
	public static function color( $i, $color = '' ) {
		return '' !== $color ? $color : 'var(--wpbb-chart-' . ( ( $i % 8 ) + 1 ) . ')';
	}

	/**
	 * Decimals needed to show the data faithfully (0–2).
	 *
	 * @param array $a Normalized attributes.
	 * @return int
	 */
	private static function decimals( array $a ) {
		$decimals = 0;
		foreach ( $a['datasets'] as $set ) {
			foreach ( $set['values'] as $value ) {
				if ( null !== $value && floor( $value ) !== $value ) {
					$decimals = max( $decimals, strlen( rtrim( substr( strrchr( (string) $value, '.' ), 1 ), '0' ) ) );
				}
			}
		}
		return min( 2, $decimals );
	}

	/**
	 * A formatted value with prefix and suffix.
	 *
	 * @param float $value    Value.
	 * @param array $a        Normalized attributes.
	 * @param int   $decimals Decimals.
	 * @return string
	 */
	public static function format( $value, array $a, $decimals = 0 ) {
		$sign = $value < 0 ? '-' : '';
		return $sign . $a['valuePrefix'] . number_format_i18n( abs( $value ), $decimals ) . $a['valueSuffix'];
	}

	/**
	 * A "nice" axis: round bounds and step for about five ticks.
	 *
	 * @param float $min Data minimum.
	 * @param float $max Data maximum.
	 * @return array{0: float, 1: float, 2: float} Min, max, step.
	 */
	public static function nice_scale( $min, $max ) {
		if ( $max === $min ) {
			$max = $min + ( 0.0 === (float) $min ? 1 : abs( $min ) );
		}
		$range = $max - $min;
		$rough = $range / 5;
		$power = pow( 10, floor( log10( $rough ) ) );
		foreach ( array( 1, 2, 2.5, 5, 10 ) as $factor ) {
			$step = $factor * $power;
			if ( $rough <= $step ) {
				break;
			}
		}
		return array( floor( $min / $step ) * $step, ceil( $max / $step ) * $step, $step );
	}

	/**
	 * The CSV address of a data link. Google Sheets links (editing or "published to
	 * the web") are turned into their CSV export; other links are used as they are.
	 *
	 * @param string $url Link.
	 * @return string '' when not a usable http(s) link.
	 */
	public static function csv_url( $url ) {
		$url = esc_url_raw( trim( (string) $url ), array( 'http', 'https' ) );
		if ( '' === $url ) {
			return '';
		}
		if ( false !== strpos( $url, 'output=csv' ) || false !== strpos( $url, 'format=csv' ) ) {
			return $url;
		}
		$gid = preg_match( '/[#&?]gid=(\d+)/', $url, $g ) ? $g[1] : '0';
		// Published to the web: https://docs.google.com/spreadsheets/d/e/{id}/pubhtml.
		if ( preg_match( '#^https://docs\.google\.com/spreadsheets/d/e/([A-Za-z0-9_-]+)#', $url, $m ) ) {
			return 'https://docs.google.com/spreadsheets/d/e/' . $m[1] . '/pub?output=csv&gid=' . $gid;
		}
		// Shared with "anyone with the link": https://docs.google.com/spreadsheets/d/{id}/edit.
		if ( preg_match( '#^https://docs\.google\.com/spreadsheets/d/([A-Za-z0-9_-]{20,})#', $url, $m ) ) {
			return 'https://docs.google.com/spreadsheets/d/' . $m[1] . '/export?format=csv&gid=' . $gid;
		}
		return $url;
	}

	/**
	 * Parse CSV text: first row = series names (its first cell is ignored), then one
	 * row per label. Commas, semicolons or tabs; currency signs and thousands
	 * separators in numbers are ignored.
	 *
	 * @param string $text CSV.
	 * @return array|null { labels, datasets } or null.
	 */
	public static function parse_csv( $text ) {
		$lines = array_values( array_filter( preg_split( '/\r\n|\r|\n/', (string) $text ), 'strlen' ) );
		if ( count( $lines ) < 2 ) {
			return null;
		}
		$first = $lines[0];
		$sep   = false !== strpos( $first, "\t" ) ? "\t" : ( substr_count( $first, ';' ) > substr_count( $first, ',' ) ? ';' : ',' );
		$rows  = array();
		foreach ( array_slice( $lines, 0, self::MAX_LABELS + 1 ) as $line ) {
			$rows[] = array_map( 'trim', str_getcsv( $line, $sep, '"', '\\' ) );
		}
		$names = array_slice( $rows[0], 1, self::MAX_DATASETS );
		if ( ! $names ) {
			return null;
		}
		$labels   = array();
		$datasets = array();
		foreach ( $names as $s => $name ) {
			$datasets[ $s ] = array(
				'label'  => $name,
				'color'  => '',
				'values' => array(),
			);
		}
		foreach ( array_slice( $rows, 1 ) as $row ) {
			$labels[] = isset( $row[0] ) ? $row[0] : '';
			foreach ( $names as $s => $name ) {
				$cell = isset( $row[ $s + 1 ] ) ? preg_replace( '/[^\d.\-]/', '', $row[ $s + 1 ] ) : '';

				$datasets[ $s ]['values'][] = is_numeric( $cell ) ? (float) $cell : null;
			}
		}
		return array(
			'labels'   => $labels,
			'datasets' => array_values( $datasets ),
		);
	}

	/**
	 * Data from a link, cached. Fetched with wp_safe_remote_get() (no local or
	 * private addresses), at most 256 KB. Failures are cached for five minutes so a
	 * broken link does not slow every page view.
	 *
	 * @param string $url     Link.
	 * @param int    $minutes Cache lifetime.
	 * @return array|null { labels, datasets } or null.
	 */
	public static function load_remote( $url, $minutes = 60 ) {
		$csv = self::csv_url( $url );
		if ( '' === $csv ) {
			return null;
		}
		$key    = 'wpbb_chart_' . md5( $csv );
		$cached = get_transient( $key );
		if ( is_array( $cached ) ) {
			return empty( $cached['failed'] ) ? $cached : null;
		}

		$response = wp_safe_remote_get(
			$csv,
			array(
				'timeout'             => 8,
				'redirection'         => 3,
				'limit_response_size' => 262144,
			)
		);
		$data     = null;
		if ( ! is_wp_error( $response ) && 200 === (int) wp_remote_retrieve_response_code( $response ) ) {
			$data = self::parse_csv( wp_remote_retrieve_body( $response ) );
		}
		if ( ! $data ) {
			set_transient( $key, array( 'failed' => true ), 5 * MINUTE_IN_SECONDS );
			return null;
		}
		set_transient( $key, $data, max( 5, min( 1440, (int) $minutes ) ) * MINUTE_IN_SECONDS );
		return $data;
	}

	/**
	 * Radar chart: rings and spokes in a square SVG, labels and points in HTML.
	 *
	 * @param array $a Normalized attributes.
	 * @return string
	 */
	private static function radar( array $a ) {
		$count = count( $a['labels'] );
		if ( $count < 3 ) {
			// A radar needs at least three axes; show bars instead.
			$a['chartType'] = 'bar';
			return self::cartesian( $a );
		}
		$decimals = self::decimals( $a );
		$max      = 0.0;
		foreach ( $a['datasets'] as $set ) {
			foreach ( $set['values'] as $v ) {
				$max = max( $max, (float) $v );
			}
		}
		list( , $hi, $step ) = self::nice_scale( 0.0, $max > 0 ? $max : 1.0 );
		$rings               = max( 1, (int) round( $hi / $step ) );
		$radius              = 40;

		$at = static function ( $i, $r ) use ( $count ) {
			$angle = deg2rad( -90 + 360 * $i / $count );
			return array( 50 + $r * cos( $angle ), 50 + $r * sin( $angle ) );
		};

		// Grid rings, spokes and ring values.
		$svg   = '';
		$ticks = '';
		if ( $a['showGrid'] ) {
			for ( $k = 1; $k <= $rings; $k++ ) {
				$points = array();
				for ( $i = 0; $i < $count; $i++ ) {
					$p        = $at( $i, $radius * $k / $rings );
					$points[] = sprintf( '%.2f,%.2f', $p[0], $p[1] );
				}
				$svg   .= '<polygon class="wpbb-chart__grid" points="' . esc_attr( implode( ' ', $points ) ) . '" fill="none" vector-effect="non-scaling-stroke" />';
				$ticks .= sprintf( '<span class="wpbb-chart__radar-tick" style="--wpbb-y:%1$s%%">%2$s</span>', esc_attr( round( 50 - $radius * $k / $rings, 2 ) ), esc_html( self::format( $step * $k, $a ) ) );
			}
			for ( $i = 0; $i < $count; $i++ ) {
				$p    = $at( $i, $radius );
				$svg .= sprintf( '<line class="wpbb-chart__grid" x1="50" y1="50" x2="%.2f" y2="%.2f" vector-effect="non-scaling-stroke" />', $p[0], $p[1] );
			}
		}

		// Axis labels around the outside.
		$labels = '';
		foreach ( $a['labels'] as $i => $label ) {
			$p       = $at( $i, $radius + 5 );
			$side    = $p[0] < 45 ? 'is-left' : ( $p[0] > 55 ? 'is-right' : ( $p[1] < 50 ? 'is-top' : 'is-bottom' ) );
			$labels .= sprintf( '<span class="wpbb-chart__radar-label %1$s" style="--wpbb-x:%2$s%%;--wpbb-y:%3$s%%">%4$s</span>', esc_attr( $side ), esc_attr( round( $p[0], 2 ) ), esc_attr( round( $p[1], 2 ) ), esc_html( $label ) );
		}

		// One shape per series.
		$points_html = '';
		foreach ( $a['datasets'] as $s => $set ) {
			$color  = self::color( $s, $set['color'] );
			$corner = array();
			foreach ( $set['values'] as $i => $v ) {
				$value    = null === $v ? 0.0 : max( 0.0, $v );
				$p        = $at( $i, $radius * min( 1, $value / $hi ) );
				$corner[] = sprintf( '%.2f,%.2f', $p[0], $p[1] );
				if ( null !== $v && $a['showPoints'] ) {
					$tip          = $a['labels'][ $i ] . ( '' !== $set['label'] ? ' · ' . $set['label'] : '' ) . ': ' . self::format( $v, $a, $decimals );
					$points_html .= sprintf( '<span class="wpbb-chart__point" style="--wpbb-x:%1$s%%;--wpbb-y:%2$s%%;--wpbb-c:%3$s" data-tip="%4$s"></span>', esc_attr( round( $p[0], 2 ) ), esc_attr( round( $p[1], 2 ) ), esc_attr( $color ), esc_attr( $tip ) );
				}
			}
			$svg .= sprintf( '<polygon class="wpbb-chart__radar-area" points="%1$s" fill="%2$s" stroke="%2$s" vector-effect="non-scaling-stroke" style="--wpbb-i:%3$d" />', esc_attr( implode( ' ', $corner ) ), esc_attr( $color ), (int) $s );
		}

		$legend = array();
		if ( count( $a['datasets'] ) > 1 || '' !== $a['datasets'][0]['label'] ) {
			foreach ( $a['datasets'] as $s => $set ) {
				/* translators: %d: series number */
				$legend[] = array( '' !== $set['label'] ? $set['label'] : sprintf( __( 'Series %d', 'brigade-blocks-addons' ), $s + 1 ), self::color( $s, $set['color'] ) );
			}
		}

		return sprintf(
			'<div class="wpbb-chart__radar"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">%1$s</svg><div class="wpbb-chart__radar-text" aria-hidden="true">%2$s%3$s</div>%4$s</div>%5$s',
			$svg,
			$ticks,
			$labels,
			$points_html,
			$a['showLegend'] && $legend ? self::legend( $legend ) : ''
		);
	}

	/**
	 * Render a chart.
	 *
	 * @param array  $a       Normalized attributes.
	 * @param string $wrapper Block wrapper attributes (escaped).
	 * @return string
	 */
	public static function render( array $a, $wrapper ) {
		if ( ! $a['labels'] || ! $a['datasets'] ) {
			return '';
		}
		if ( 'radar' === $a['chartType'] ) {
			$body = self::radar( $a );
		} elseif ( in_array( $a['chartType'], array( 'pie', 'doughnut' ), true ) ) {
			$body = self::circular( $a );
		} else {
			$body = self::cartesian( $a );
		}

		$title   = '' !== $a['title'] ? '<p class="wpbb-chart__title">' . esc_html( $a['title'] ) . '</p>' : '';
		$caption = '' !== $a['caption'] ? '<figcaption class="wpbb-chart__caption">' . esc_html( $a['caption'] ) . '</figcaption>' : '';

		return sprintf(
			'<figure %1$s role="figure" aria-label="%2$s">%3$s%4$s%5$s%6$s</figure>',
			$wrapper,
			esc_attr( '' !== $a['title'] ? $a['title'] : __( 'Chart', 'brigade-blocks-addons' ) ),
			$title,
			$body, // Escaped in the builders.
			self::table( $a ),
			$caption
		);
	}

	/**
	 * Legend entries.
	 *
	 * @param array $items Pairs [label, colour, extra text].
	 * @return string
	 */
	private static function legend( array $items ) {
		$html = '';
		foreach ( $items as $item ) {
			$html .= sprintf(
				'<li><span class="wpbb-chart__swatch" style="--wpbb-c:%1$s"></span><span class="wpbb-chart__legend-label">%2$s</span>%3$s</li>',
				esc_attr( $item[1] ),
				esc_html( $item[0] ),
				isset( $item[2] ) && '' !== $item[2] ? '<span class="wpbb-chart__legend-value">' . esc_html( $item[2] ) . '</span>' : ''
			);
		}
		return '<ul class="wpbb-chart__legend" aria-hidden="true">' . $html . '</ul>';
	}

	/**
	 * Visually hidden data table (what screen readers use).
	 *
	 * @param array $a Normalized attributes.
	 * @return string
	 */
	private static function table( array $a ) {
		$decimals = self::decimals( $a );
		$head     = '<th scope="col">' . esc_html__( 'Label', 'brigade-blocks-addons' ) . '</th>';
		foreach ( $a['datasets'] as $i => $set ) {
			/* translators: %d: series number */
			$head .= '<th scope="col">' . esc_html( '' !== $set['label'] ? $set['label'] : sprintf( __( 'Series %d', 'brigade-blocks-addons' ), $i + 1 ) ) . '</th>';
		}
		$rows = '';
		foreach ( $a['labels'] as $j => $label ) {
			$rows .= '<tr><th scope="row">' . esc_html( $label ) . '</th>';
			foreach ( $a['datasets'] as $set ) {
				$value = $set['values'][ $j ];
				$rows .= '<td>' . esc_html( null === $value ? '—' : self::format( $value, $a, $decimals ) ) . '</td>';
			}
			$rows .= '</tr>';
		}
		return '<table class="screen-reader-text"><caption>' . esc_html( '' !== $a['title'] ? $a['title'] : __( 'Chart data', 'brigade-blocks-addons' ) ) . '</caption><thead><tr>' . $head . '</tr></thead><tbody>' . $rows . '</tbody></table>';
	}

	/**
	 * Pie and doughnut.
	 *
	 * @param array $a Normalized attributes.
	 * @return string
	 */
	private static function circular( array $a ) {
		$set      = $a['datasets'][0];
		$values   = array_map( static function ( $v ) {
			return null === $v ? 0.0 : max( 0.0, $v );
		}, $set['values'] );
		$total    = array_sum( $values );
		$decimals = self::decimals( $a );
		$doughnut = 'doughnut' === $a['chartType'];

		// Circle of circumference 100: r = 100 / (2π).
		$r      = $doughnut ? 15.9155 : 7.9577;
		$width  = $doughnut ? 7 : 15.9155;
		$offset = 25.0; // Start at 12 o'clock.
		$slices = '';
		$legend = array();

		foreach ( $values as $i => $value ) {
			$color    = self::color( $i );
			$share    = $total > 0 ? $value / $total * 100 : 0;
			$percent  = number_format_i18n( $share, $share > 0 && $share < 10 ? 1 : 0 ) . '%';
			$legend[] = array( $a['labels'][ $i ], $color, self::format( $value, $a, $decimals ) . ' · ' . $percent );
			if ( $share <= 0 ) {
				continue;
			}
			$tip     = $a['labels'][ $i ] . ': ' . self::format( $value, $a, $decimals ) . ' (' . $percent . ')';
			$slices .= sprintf(
				'<circle class="wpbb-chart__slice" cx="21" cy="21" r="%1$s" fill="none" stroke="%2$s" stroke-width="%3$s" stroke-dasharray="%4$s %5$s" stroke-dashoffset="%6$s" data-tip="%7$s" style="--wpbb-i:%8$d"><title>%7$s</title></circle>',
				esc_attr( $r ),
				esc_attr( $color ),
				esc_attr( $width ),
				esc_attr( round( $share, 4 ) ),
				esc_attr( round( 100 - $share, 4 ) ),
				esc_attr( round( $offset, 4 ) ),
				esc_attr( $tip ),
				(int) $i
			);
			$offset -= $share;
		}

		$center = '';
		if ( $doughnut && 'none' !== $a['centerLabel'] ) {
			$text   = 'custom' === $a['centerLabel'] ? $a['centerText'] : self::format( $total, $a, $decimals );
			$center = '' !== $text ? '<span class="wpbb-chart__center" aria-hidden="true"><strong>' . esc_html( $text ) . '</strong>' . ( 'total' === $a['centerLabel'] ? '<small>' . esc_html__( 'Total', 'brigade-blocks-addons' ) . '</small>' : '' ) . '</span>' : '';
		}

		return sprintf(
			'<div class="wpbb-chart__circle-wrap"><div class="wpbb-chart__circle"><svg viewBox="0 0 42 42" aria-hidden="true" focusable="false">%1$s</svg>%2$s</div>%3$s</div>',
			$slices,
			$center,
			$a['showLegend'] ? self::legend( $legend ) : ''
		);
	}

	/**
	 * Smooth path through points (Catmull-Rom as cubic Béziers).
	 *
	 * @param array $points [x, y] pairs.
	 * @param bool  $smooth Curve or straight lines.
	 * @return string SVG path data.
	 */
	private static function path( array $points, $smooth ) {
		$d = '';
		$n = count( $points );
		foreach ( $points as $i => $p ) {
			if ( 0 === $i ) {
				$d .= sprintf( 'M%.2f %.2f', $p[0], $p[1] );
				continue;
			}
			if ( ! $smooth ) {
				$d .= sprintf( 'L%.2f %.2f', $p[0], $p[1] );
				continue;
			}
			$p0 = $points[ max( 0, $i - 2 ) ];
			$p1 = $points[ $i - 1 ];
			$p3 = $points[ min( $n - 1, $i + 1 ) ];
			$d .= sprintf(
				'C%.2f %.2f %.2f %.2f %.2f %.2f',
				$p1[0] + ( $p[0] - $p0[0] ) / 6,
				$p1[1] + ( $p[1] - $p0[1] ) / 6,
				$p[0] - ( $p3[0] - $p1[0] ) / 6,
				$p[1] - ( $p3[1] - $p1[1] ) / 6,
				$p[0],
				$p[1]
			);
		}
		return $d;
	}

	/**
	 * Bar, horizontal bar, line and area.
	 *
	 * @param array $a Normalized attributes.
	 * @return string
	 */
	private static function cartesian( array $a ) {
		$type       = $a['chartType'];
		$horizontal = 'bar-horizontal' === $type;
		$bars       = 'bar' === $type || $horizontal;
		$stacked    = $bars && $a['stacked'] && count( $a['datasets'] ) > 1;
		$count      = count( $a['labels'] );
		$decimals   = self::decimals( $a );

		// Value range (stacked bars add up per label, positives and negatives apart).
		$min = INF;
		$max = -INF;
		for ( $j = 0; $j < $count; $j++ ) {
			$sum_pos = 0.0;
			$sum_neg = 0.0;
			foreach ( $a['datasets'] as $set ) {
				$v = $set['values'][ $j ];
				if ( null === $v ) {
					continue;
				}
				if ( $stacked ) {
					if ( $v >= 0 ) {
						$sum_pos += $v;
					} else {
						$sum_neg += $v;
					}
				} else {
					$min = min( $min, $v );
					$max = max( $max, $v );
				}
			}
			if ( $stacked ) {
				$min = min( $min, $sum_neg );
				$max = max( $max, $sum_pos );
			}
		}
		if ( INF === $min ) {
			$min = 0.0;
			$max = 1.0;
		}
		if ( $a['beginAtZero'] || $bars ) {
			$min = min( 0.0, $min );
			$max = max( 0.0, $max );
		}
		list( $lo, $hi, $step ) = self::nice_scale( $min, $max );
		$span = $hi - $lo;

		// Value → position along the value axis, 0–1000 in SVG units.
		$pos = static function ( $v ) use ( $lo, $span ) {
			return ( $v - $lo ) / $span * 1000;
		};
		$zero = $pos( max( $lo, min( $hi, 0.0 ) ) );

		$svg    = '';
		$points = '';
		$values = '';

		// Grid lines and value-axis ticks.
		$ticks       = '';
		$tick_sizers = '';
		$tick_count = (int) round( $span / $step );
		for ( $k = 0; $k <= $tick_count; $k++ ) {
			$t      = $lo + $k * $step;
			$at     = $pos( $t );
			$tick   = self::format( $t, $a, $step < 1 ? min( 2, $decimals + 1 ) : 0 );
			$ticks .= sprintf( '<span style="--wpbb-at:%1$s%%">%2$s</span>', esc_attr( round( $at / 10, 3 ) ), esc_html( $tick ) );
			$tick_sizers .= '<span class="wpbb-chart__sizer">' . esc_html( $tick ) . '</span>';
			if ( $a['showGrid'] ) {
				$svg .= $horizontal
					? sprintf( '<line class="wpbb-chart__grid" x1="%1$.1f" x2="%1$.1f" y1="0" y2="1000" vector-effect="non-scaling-stroke" />', $at )
					: sprintf( '<line class="wpbb-chart__grid" x1="0" x2="1000" y1="%1$.1f" y2="%1$.1f" vector-effect="non-scaling-stroke" />', 1000 - $at );
			}
		}
		// Zero line when the axis crosses zero.
		if ( $lo < 0 ) {
			$svg .= $horizontal
				? sprintf( '<line class="wpbb-chart__zero" x1="%1$.1f" x2="%1$.1f" y1="0" y2="1000" vector-effect="non-scaling-stroke" />', $zero )
				: sprintf( '<line class="wpbb-chart__zero" x1="0" x2="1000" y1="%1$.1f" y2="%1$.1f" vector-effect="non-scaling-stroke" />', 1000 - $zero );
		}

		$band = 1000 / $count; // Space per label along the category axis.
		$sets = count( $a['datasets'] );

		if ( $bars ) {
			$group = $band * 0.72;
			$width = $stacked ? $group : $group / $sets;
			for ( $j = 0; $j < $count; $j++ ) {
				$stack_pos = 0.0;
				$stack_neg = 0.0;
				foreach ( $a['datasets'] as $s => $set ) {
					$v = $set['values'][ $j ];
					if ( null === $v ) {
						continue;
					}
					if ( $stacked ) {
						$from = $v >= 0 ? $stack_pos : $stack_neg;
						$to   = $from + $v;
						if ( $v >= 0 ) {
							$stack_pos = $to;
						} else {
							$stack_neg = $to;
						}
						$start = $j * $band + ( $band - $group ) / 2;
					} else {
						$from  = 0.0;
						$to    = $v;
						$start = $j * $band + ( $band - $group ) / 2 + $s * $width;
					}
					$a1    = $pos( max( $lo, min( $hi, $from ) ) );
					$a2    = $pos( max( $lo, min( $hi, $to ) ) );
					$low   = min( $a1, $a2 );
					$len   = abs( $a2 - $a1 );
					$color = self::color( $s, $set['color'] );
					$tip   = $a['labels'][ $j ] . ( '' !== $set['label'] ? ' · ' . $set['label'] : '' ) . ': ' . self::format( $v, $a, $decimals );
					$gap   = $stacked ? 0 : min( 6, $width * 0.12 );

					$svg .= $horizontal
						? sprintf( '<rect class="wpbb-chart__bar%8$s" x="%1$.2f" y="%2$.2f" width="%3$.2f" height="%4$.2f" fill="%5$s" data-tip="%6$s" style="--wpbb-i:%7$d"><title>%6$s</title></rect>', $low, $start + $gap / 2, $len, $width - $gap, esc_attr( $color ), esc_attr( $tip ), (int) $j, $v < 0 ? ' is-negative' : '' )
						: sprintf( '<rect class="wpbb-chart__bar%8$s" x="%1$.2f" y="%2$.2f" width="%3$.2f" height="%4$.2f" fill="%5$s" data-tip="%6$s" style="--wpbb-i:%7$d"><title>%6$s</title></rect>', $start + $gap / 2, 1000 - $low - $len, $width - $gap, $len, esc_attr( $color ), esc_attr( $tip ), (int) $j, $v < 0 ? ' is-negative' : '' );

					if ( $a['showValues'] && ! $stacked ) {
						$mid     = ( $start + $width / 2 ) / 10;
						$end     = ( $v >= 0 ? max( $a1, $a2 ) : min( $a1, $a2 ) ) / 10;
						$values .= $horizontal
							? sprintf( '<span class="wpbb-chart__value is-h%1$s" style="--wpbb-x:%2$s%%;--wpbb-y:%3$s%%">%4$s</span>', $v < 0 ? ' is-negative' : '', esc_attr( round( $end, 3 ) ), esc_attr( round( $mid, 3 ) ), esc_html( self::format( $v, $a, $decimals ) ) )
							: sprintf( '<span class="wpbb-chart__value%1$s" style="--wpbb-x:%2$s%%;--wpbb-y:%3$s%%">%4$s</span>', $v < 0 ? ' is-negative' : '', esc_attr( round( $mid, 3 ) ), esc_attr( round( 100 - $end, 3 ) ), esc_html( self::format( $v, $a, $decimals ) ) );
					}
				}
			}
		} else {
			$area = 'area' === $type;
			foreach ( $a['datasets'] as $s => $set ) {
				$color = self::color( $s, $set['color'] );
				// Runs of consecutive values; gaps (no data) break the line.
				$runs = array( array() );
				foreach ( $set['values'] as $j => $v ) {
					if ( null === $v ) {
						$runs[] = array();
						continue;
					}
					$x = ( $j + 0.5 ) * $band;
					$y = 1000 - $pos( $v );

					$runs[ count( $runs ) - 1 ][] = array( $x, $y );

					$tip = $a['labels'][ $j ] . ( '' !== $set['label'] ? ' · ' . $set['label'] : '' ) . ': ' . self::format( $v, $a, $decimals );
					if ( $a['showPoints'] ) {
						$points .= sprintf( '<span class="wpbb-chart__point" style="--wpbb-x:%1$s%%;--wpbb-y:%2$s%%;--wpbb-c:%3$s;--wpbb-i:%4$d" data-tip="%5$s"></span>', esc_attr( round( $x / 10, 3 ) ), esc_attr( round( $y / 10, 3 ) ), esc_attr( $color ), (int) $j, esc_attr( $tip ) );
					}
					if ( $a['showValues'] ) {
						$values .= sprintf( '<span class="wpbb-chart__value" style="--wpbb-x:%1$s%%;--wpbb-y:%2$s%%">%3$s</span>', esc_attr( round( $x / 10, 3 ) ), esc_attr( round( $y / 10, 3 ) ), esc_html( self::format( $v, $a, $decimals ) ) );
					}
				}
				foreach ( $runs as $run ) {
					if ( ! $run ) {
						continue;
					}
					$d = self::path( $run, $a['smooth'] );
					if ( $area ) {
						$last = $run[ count( $run ) - 1 ];
						$svg .= sprintf( '<path class="wpbb-chart__area" d="%1$s L%2$.2f %3$.2f L%4$.2f %3$.2f Z" fill="%5$s" />', esc_attr( $d ), $last[0], 1000 - $zero, $run[0][0], esc_attr( $color ) );
					}
					$svg .= sprintf( '<path class="wpbb-chart__line" d="%1$s" stroke="%2$s" fill="none" pathLength="1" vector-effect="non-scaling-stroke" />', esc_attr( $d ), esc_attr( $color ) );
				}
			}
		}

		// Category labels.
		$cats       = '';
		$cat_sizers = '';
		foreach ( $a['labels'] as $j => $label ) {
			$cat_sizers .= '<span class="wpbb-chart__sizer">' . esc_html( $label ) . '</span>';
			$cats .= sprintf( '<span style="--wpbb-at:%1$s%%">%2$s</span>', esc_attr( round( ( $j + 0.5 ) * $band / 10, 3 ) ), esc_html( $label ) );
		}

		$legend = array();
		if ( $sets > 1 || '' !== $a['datasets'][0]['label'] ) {
			foreach ( $a['datasets'] as $s => $set ) {
				/* translators: %d: series number */
				$legend[] = array( '' !== $set['label'] ? $set['label'] : sprintf( __( 'Series %d', 'brigade-blocks-addons' ), $s + 1 ), self::color( $s, $set['color'] ) );
			}
		}

		// Each axis carries invisible, zero-height copies of its labels, which give the
		// axis its width (the positioned labels themselves take no space).
		$value_axis    = '<div class="wpbb-chart__axis is-value" aria-hidden="true">' . $tick_sizers . $ticks . '</div>';
		$category_axis = '<div class="wpbb-chart__axis is-category' . ( $count > 8 ? ' has-many' : '' ) . '" aria-hidden="true">' . $cat_sizers . $cats . '</div>';

		return sprintf(
			'<div class="wpbb-chart__frame">%1$s<div class="wpbb-chart__plot"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" focusable="false">%2$s</svg>%3$s%4$s</div>%5$s</div>%6$s',
			$horizontal ? $category_axis : $value_axis,
			$svg,
			$points,
			$values,
			$horizontal ? $value_axis : $category_axis,
			$a['showLegend'] && $legend ? self::legend( $legend ) : ''
		);
	}
}
