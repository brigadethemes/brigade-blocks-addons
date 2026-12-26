<?php
/**
 * Icon Box — server render.
 *
 * One link per card (accessible "stretched link"): the "more" link when link text is set,
 * otherwise the title itself.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_title = wp_kses(
	wpbb_attr( $attributes, 'title' ),
	array(
		'strong' => array(),
		'em'     => array(),
	)
);
$wpbb_text  = wp_kses_post( wpbb_attr( $attributes, 'text' ) );

if ( '' === trim( wp_strip_all_tags( $wpbb_title . $wpbb_text ) ) ) {
	return;
}

$wpbb_tag       = wpbb_enum( wpbb_attr( $attributes, 'titleTag' ), array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) );
$wpbb_layout    = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'top', 'left' ) );
$wpbb_align     = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'left', 'center' ) );
$wpbb_variant   = wpbb_enum( wpbb_attr( $attributes, 'variant' ), array( 'card', 'plain', 'tinted' ) );
$wpbb_link      = wpbb_link_attrs( wpbb_attr( $attributes, 'url' ), ! empty( $attributes['newTab'] ), ! empty( $attributes['nofollow'] ) );
$wpbb_link_text = wpbb_attr( $attributes, 'linkText' );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-icon-box',
				'is-layout-' . $wpbb_layout,
				'is-variant-' . $wpbb_variant,
				'has-text-align-' . $wpbb_align,
				'is-linked' => '' !== $wpbb_link,
			)
		),
	)
);

$wpbb_title_html = $wpbb_title;
if ( '' !== $wpbb_link && '' === $wpbb_link_text && '' !== $wpbb_title ) {
	$wpbb_title_html = '<a class="wpbb-icon-box__stretched"' . $wpbb_link . '>' . $wpbb_title . '</a>';
}
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php echo wp_kses( wpbb_badge( $attributes ), wpbb_allowed_html() ); ?>
	<div class="wpbb-icon-box__body">
		<?php if ( '' !== $wpbb_title ) : ?>
			<<?php echo tag_escape( $wpbb_tag ); ?> class="wpbb-icon-box__title"><?php echo wp_kses( $wpbb_title_html, wpbb_allowed_html() ); ?></<?php echo tag_escape( $wpbb_tag ); ?>>
		<?php endif; ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_text ) ) ) : ?>
			<p class="wpbb-icon-box__text"><?php echo wp_kses( $wpbb_text, wpbb_allowed_html() ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $wpbb_link && '' !== $wpbb_link_text ) : ?>
			<a class="wpbb-icon-box__more wpbb-icon-box__stretched"<?php echo wp_kses( $wpbb_link, wpbb_allowed_html() ); ?>>
				<?php echo esc_html( $wpbb_link_text ); ?>
				<?php echo wp_kses( wpbb_icon( 'arrow-right', array( 'size' => 16 ) ), wpbb_allowed_html() ); ?>
			</a>
		<?php endif; ?>
	</div>
</div>
