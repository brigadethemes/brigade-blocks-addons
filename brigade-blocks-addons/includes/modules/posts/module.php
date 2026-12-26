<?php
/**
 * Posts module — server bootstrap. Loaded only while the module is active.
 *
 * Provides the shared query builder, card renderer and AJAX endpoint used by the
 * Posts block (grid, list, masonry, carousel, slider, recent, related) and registers
 * the two optional front-end scripts, which the block enqueues only when a layout or
 * feature actually needs them.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Posts;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-query.php';
require_once __DIR__ . '/class-card.php';
require_once __DIR__ . '/class-rest.php';

Rest::register();

/**
 * Register (not enqueue) the optional front-end scripts.
 *
 * @return void
 */
function register_scripts() {
	wp_register_script(
		'wpbb-posts-ajax',
		WPBB_URL . 'assets/js/posts-ajax.js',
		array(),
		WPBB_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
	wp_localize_script(
		'wpbb-posts-ajax',
		'wpbbPosts',
		array(
			'endpoint' => esc_url_raw( rest_url( Rest::NAMESPACE_V1 . '/posts' ) ),
			'i18n'     => array(
				/* translators: %d: number of posts */
				'loaded'  => __( '%d more posts loaded.', 'brigade-blocks-addons' ),
				/* translators: %s: number of posts now shown (announced to screen readers after filtering) */
				'showing' => __( 'Showing %s.', 'brigade-blocks-addons' ),
				'none'    => __( 'No posts found.', 'brigade-blocks-addons' ),
				'error'   => __( 'Could not load posts. Please try again.', 'brigade-blocks-addons' ),
			),
		)
	);
}
add_action( 'init', __NAMESPACE__ . '\\register_scripts', 5 );
