<?php
/**
 * Heading — server render.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_content     = wp_kses_post( wpbb_attr( $attributes, 'content' ) );
$wpbb_description = wp_kses_post( wpbb_attr( $attributes, 'description' ) );
$wpbb_eyebrow     = wpbb_attr( $attributes, 'eyebrow' );

if ( '' === trim( wp_strip_all_tags( $wpbb_content ) ) && '' === trim( wp_strip_all_tags( $wpbb_description ) ) ) {
	return;
}

$wpbb_level = (int) wpbb_attr( $attributes, 'level', 2 );
$wpbb_level = ( $wpbb_level >= 1 && $wpbb_level <= 6 ) ? $wpbb_level : 2;
$wpbb_size  = wpbb_enum( wpbb_attr( $attributes, 'size' ), array( 'lg', 'md', 'xl' ) );
$wpbb_align = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'left', 'center', 'right' ) );

$wpbb_wrapper = get_block_wrapper_attributes(
	array( 'class' => wpbb_classes( array( 'wpbb-heading', 'is-size-' . $wpbb_size, 'has-text-align-' . $wpbb_align ) ) )
);
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php if ( '' !== $wpbb_eyebrow ) : ?>
		<span class="wpbb-heading__eyebrow"><?php echo esc_html( $wpbb_eyebrow ); ?></span>
	<?php endif; ?>
	<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_content ) ) ) : ?>
		<h<?php echo absint( $wpbb_level ); ?> class="wpbb-heading__title"><?php echo wp_kses( $wpbb_content, wpbb_allowed_html() ); ?></h<?php echo absint( $wpbb_level ); ?>>
	<?php endif; ?>
	<?php if ( ! empty( $attributes['separator'] ) ) : ?>
		<span class="wpbb-heading__separator" aria-hidden="true"></span>
	<?php endif; ?>
	<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_description ) ) ) : ?>
		<p class="wpbb-heading__description"><?php echo wp_kses( $wpbb_description, wpbb_allowed_html() ); ?></p>
	<?php endif; ?>
</div>
