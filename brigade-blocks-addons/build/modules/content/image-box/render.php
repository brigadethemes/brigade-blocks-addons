<?php
/**
 * Image Box — server render.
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
$wpbb_img   = wpbb_image( $attributes, array( 'class' => 'wpbb-image-box__img' ) );

if ( '' === $wpbb_img && '' === trim( wp_strip_all_tags( $wpbb_title . $wpbb_text ) ) ) {
	return;
}

$wpbb_tag       = wpbb_enum( wpbb_attr( $attributes, 'titleTag' ), array( 'h3', 'h2', 'h4', 'h5', 'h6', 'p' ) );
$wpbb_layout    = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'stacked', 'overlay' ) );
$wpbb_align     = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'left', 'center' ) );
$wpbb_ratio     = wpbb_enum( wpbb_attr( $attributes, 'aspectRatio' ), array( '4/3', 'auto', '1/1', '3/2', '16/9', '3/4' ) );
$wpbb_link      = wpbb_link_attrs( wpbb_attr( $attributes, 'href' ), ! empty( $attributes['newTab'] ), ! empty( $attributes['nofollow'] ) );
$wpbb_link_text = wpbb_attr( $attributes, 'linkText' );

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes(
			array(
				'wpbb-image-box',
				'is-layout-' . $wpbb_layout,
				'has-text-align-' . $wpbb_align,
				'is-linked' => '' !== $wpbb_link,
			)
		),
	)
);

$wpbb_title_html = $wpbb_title;
if ( '' !== $wpbb_link && '' === $wpbb_link_text && '' !== $wpbb_title ) {
	$wpbb_title_html = '<a class="wpbb-image-box__stretched"' . $wpbb_link . '>' . $wpbb_title . '</a>';
}
$wpbb_media_style = 'auto' !== $wpbb_ratio ? wpbb_style( array( 'aspect-ratio' => $wpbb_ratio ) ) : '';
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php if ( '' !== $wpbb_img ) : ?>
		<div class="wpbb-image-box__media"<?php if ( $wpbb_media_style ) : ?> style="<?php echo esc_attr( $wpbb_media_style ); ?>"<?php endif; ?>>
			<?php echo wp_kses( $wpbb_img, wpbb_allowed_html() ); ?>
		</div>
	<?php endif; ?>
	<div class="wpbb-image-box__body">
		<?php if ( '' !== $wpbb_title ) : ?>
			<<?php echo tag_escape( $wpbb_tag ); ?> class="wpbb-image-box__title"><?php echo wp_kses( $wpbb_title_html, wpbb_allowed_html() ); ?></<?php echo tag_escape( $wpbb_tag ); ?>>
		<?php endif; ?>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_text ) ) ) : ?>
			<p class="wpbb-image-box__text"><?php echo wp_kses( $wpbb_text, wpbb_allowed_html() ); ?></p>
		<?php endif; ?>
		<?php if ( '' !== $wpbb_link && '' !== $wpbb_link_text ) : ?>
			<a class="wpbb-image-box__more wpbb-image-box__stretched"<?php echo wp_kses( $wpbb_link, wpbb_allowed_html() ); ?>>
				<?php echo esc_html( $wpbb_link_text ); ?>
				<?php echo wp_kses( wpbb_icon( 'arrow-right', array( 'size' => 16 ) ), wpbb_allowed_html() ); ?>
			</a>
		<?php endif; ?>
	</div>
</div>
