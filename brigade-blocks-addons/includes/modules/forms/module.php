<?php
/**
 * Forms module bootstrap.
 *
 * - Account endpoints for the Login Form block (login, register, lost password).
 * - Editor data for the Form Styler block: the forms of Contact Form 7 and WPForms,
 *   when those plugins are active.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Forms;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-account.php';

Account::register();

/**
 * Supported form plugins: whether each is active, and its forms.
 *
 * @return array<string, array{label: string, active: bool, forms: array}>
 */
function form_providers() {
	$providers = array(
		'cf7'     => array(
			'label'     => 'Contact Form 7',
			'active'    => defined( 'WPCF7_VERSION' ),
			'post_type' => 'wpcf7_contact_form',
		),
		'wpforms' => array(
			'label'     => 'WPForms',
			'active'    => function_exists( 'wpforms' ),
			'post_type' => 'wpforms',
		),
	);
	foreach ( $providers as $slug => $provider ) {
		$forms = array();
		if ( $provider['active'] ) {
			$posts = get_posts(
				array(
					'post_type'      => $provider['post_type'],
					'post_status'    => 'publish',
					'posts_per_page' => 200,
					'orderby'        => 'title',
					'order'          => 'ASC',
				)
			);
			foreach ( $posts as $post ) {
				$forms[] = array(
					'id'    => (int) $post->ID,
					'title' => '' !== $post->post_title ? $post->post_title : '#' . $post->ID,
				);
			}
		}
		unset( $provider['post_type'] );
		$provider['forms']  = $forms;
		$providers[ $slug ] = $provider;
	}
	return $providers;
}

add_action(
	'enqueue_block_editor_assets',
	static function () {
		$data = array(
			'providers'   => form_providers(),
			'canRegister' => (bool) get_option( 'users_can_register' ),
			'settingsUrl' => current_user_can( 'manage_options' ) ? admin_url( 'options-general.php' ) : '',
		);
		wp_register_script( 'wpbb-forms-editor-data', false, array(), WPBB_VERSION, false );
		wp_enqueue_script( 'wpbb-forms-editor-data' );
		wp_add_inline_script( 'wpbb-forms-editor-data', 'window.wpbbForms = ' . wp_json_encode( $data ) . ';' );
	}
);
