<?php
/**
 * Form Styler — server render: the chosen Contact Form 7 or WPForms form, through
 * the plugin's own shortcode (so validation, spam protection and submissions stay
 * the plugin's), wrapped for styling.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_provider = wpbb_enum( wpbb_attr( $attributes, 'provider', 'cf7' ), array( 'cf7', 'wpforms' ) );
$wpbb_form_id  = absint( wpbb_attr( $attributes, 'formId', 0 ) );
$wpbb_preview  = defined( 'REST_REQUEST' ) && REST_REQUEST && current_user_can( 'edit_posts' );

$wpbb_active = 'cf7' === $wpbb_provider ? defined( 'WPCF7_VERSION' ) : function_exists( 'wpforms' );
$wpbb_type   = 'cf7' === $wpbb_provider ? 'wpcf7_contact_form' : 'wpforms';
$wpbb_valid  = $wpbb_active && $wpbb_form_id && get_post_type( $wpbb_form_id ) === $wpbb_type && 'publish' === get_post_status( $wpbb_form_id );

if ( ! $wpbb_valid ) {
	if ( $wpbb_preview ) {
		$wpbb_hint = $wpbb_active
			? __( 'Choose a form in the block settings.', 'brigade-blocks-addons' )
			/* translators: %s: form plugin name */
			: sprintf( __( '%s is not active. Activate it, or choose another form plugin.', 'brigade-blocks-addons' ), 'cf7' === $wpbb_provider ? 'Contact Form 7' : 'WPForms' );
		printf( '<div %s><p class="wpbb-form-styler__empty">%s</p></div>', wp_kses_data( get_block_wrapper_attributes( array( 'class' => 'wpbb-form-styler' ) ) ), esc_html( $wpbb_hint ) );
	}
	return;
}

$wpbb_shortcode = 'cf7' === $wpbb_provider
	? sprintf( '[contact-form-7 id="%d"]', $wpbb_form_id )
	: sprintf( '[wpforms id="%d"]', $wpbb_form_id );

printf(
	'<div %1$s>%2$s</div>',
	wp_kses_data( get_block_wrapper_attributes(
		array(
			'class' => wpbb_classes(
				array(
					'wpbb-form-styler',
					'is-provider-' . $wpbb_provider,
					'is-fields-' . wpbb_enum( wpbb_attr( $attributes, 'fieldStyle' ), array( 'outline', 'filled', 'underline' ) ),
					! empty( $attributes['buttonFullWidth'] ) ? 'has-full-width-button' : '',
				)
			),
		)
	) ),
	wp_kses( do_shortcode( $wpbb_shortcode ), wpbb_allowed_html() )
);
