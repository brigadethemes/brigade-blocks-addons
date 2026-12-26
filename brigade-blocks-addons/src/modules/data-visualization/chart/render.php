<?php
/**
 * Chart — server render (WPBB\Modules\DataVisualization\Chart).
 *
 * With "Data from a link", the linked CSV / Google Sheet replaces the saved table
 * (series colours chosen in the block are kept). If the link cannot be read, the
 * saved table is shown, and editors see a note in the preview.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

use WPBB\Modules\DataVisualization\Chart;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Chart::class ) ) {
	return;
}

$wpbb_attrs   = $attributes; // Linked data replaces labels and datasets in this copy.
$wpbb_preview = defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' );
$wpbb_notice  = '';

if ( 'url' === wpbb_attr( $attributes, 'dataSource', 'manual' ) && '' !== wpbb_attr( $attributes, 'sourceUrl' ) ) {
	$wpbb_remote = Chart::load_remote( wpbb_attr( $attributes, 'sourceUrl' ), (int) wpbb_attr( $attributes, 'cacheMinutes', 60 ) );
	if ( $wpbb_remote ) {
		$wpbb_saved = isset( $attributes['datasets'] ) && is_array( $attributes['datasets'] ) ? array_values( $attributes['datasets'] ) : array();
		foreach ( $wpbb_remote['datasets'] as $wpbb_i => $wpbb_set ) {
			if ( isset( $wpbb_saved[ $wpbb_i ]['color'] ) ) {
				$wpbb_remote['datasets'][ $wpbb_i ]['color'] = $wpbb_saved[ $wpbb_i ]['color'];
			}
		}
		$wpbb_attrs['labels']   = $wpbb_remote['labels'];
		$wpbb_attrs['datasets'] = $wpbb_remote['datasets'];
	} elseif ( $wpbb_preview ) {
		$wpbb_notice = '<p class="wpbb-chart__notice">' . esc_html__( 'The data link could not be read, so the saved data is shown. For Google Sheets, share the sheet with “Anyone with the link” or publish it to the web.', 'brigade-blocks-addons' ) . '</p>';
	}
}

$wpbb_a = Chart::normalize( $wpbb_attrs );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-chart',
				'is-type-' . $wpbb_a['chartType'],
				$wpbb_a['animate'] ? 'is-animated' : '',
			)
		),
		'style' => wpbb_style( array( '--wpbb-chart-height' => $wpbb_a['height'] . 'px' ) ),
	)
);

$wpbb_html = Chart::render( $wpbb_a, $wpbb_wrapper );
if ( '' === $wpbb_html ) {
	if ( $wpbb_preview ) {
		printf( '<div %s>%s<p>%s</p></div>', wp_kses_data( $wpbb_wrapper ), wp_kses( $wpbb_notice, wpbb_allowed_html() ), esc_html__( 'Add some data to show the chart.', 'brigade-blocks-addons' ) );
	}
	return;
}

echo wp_kses( $wpbb_notice . $wpbb_html, wpbb_allowed_html() );
