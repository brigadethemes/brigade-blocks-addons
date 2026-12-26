<?php
/**
 * Advanced module bootstrap.
 *
 * - Live results for the Advanced Search block.
 * - The post types offered in Advanced Search's settings.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Advanced;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-search.php';

Search::register();

/**
 * Editor: the post types Advanced Search can be limited to (public, viewable,
 * not attachments).
 */
add_action(
	'enqueue_block_editor_assets',
	static function () {
		$handle = 'wpbb-advanced-search-editor-script';
		if ( ! wp_script_is( $handle, 'registered' ) ) {
			return;
		}
		$types = array();
		foreach ( get_post_types( array( 'public' => true ), 'objects' ) as $type ) {
			if ( 'attachment' === $type->name || ! is_post_type_viewable( $type ) ) {
				continue;
			}
			$types[] = array(
				'value'    => $type->name,
				'label'    => $type->labels->name,
				'restBase' => $type->rest_base ? $type->rest_base : $type->name,
				'inRest'   => (bool) $type->show_in_rest,
			);
		}
		wp_add_inline_script(
			$handle,
			'window.wpbbAdvanced = ' . wp_json_encode( array( 'postTypes' => $types ) ) . ';',
			'before'
		);
	}
);
