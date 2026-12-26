<?php
/**
 * Author Box — server render.
 *
 * Only users with at least one published post are shown, so the block can't be used to
 * expose accounts (e.g. administrators) that aren't public authors.
 *
 * @package WPBB
 *
 * @var array     $attributes Block attributes.
 * @var \WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_source  = wpbb_enum( wpbb_attr( $attributes, 'source' ), array( 'current', 'user' ) );
$wpbb_user_id = 0;

if ( 'user' === $wpbb_source ) {
	$wpbb_user_id = absint( wpbb_attr( $attributes, 'userId', 0 ) );
} else {
	$wpbb_post_id = ! empty( $block->context['postId'] ) ? (int) $block->context['postId'] : get_the_ID();
	if ( $wpbb_post_id ) {
		$wpbb_user_id = (int) get_post_field( 'post_author', $wpbb_post_id );
	}
}

$wpbb_user = $wpbb_user_id ? get_userdata( $wpbb_user_id ) : false;
if ( ! $wpbb_user || ! count_user_posts( $wpbb_user_id, get_post_types( array( 'public' => true ) ), true ) ) {
	return;
}

$wpbb_layout = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'horizontal', 'vertical' ) );
$wpbb_style  = wpbb_enum( wpbb_attr( $attributes, 'boxStyle' ), array( 'tint', 'card', 'plain' ) );
$wpbb_size   = max( 48, min( 160, (int) wpbb_attr( $attributes, 'avatarSize', 88 ) ) );
$wpbb_label  = isset( $attributes['label'] ) ? (string) $attributes['label'] : __( 'Written by', 'brigade-blocks-addons' );
$wpbb_name   = $wpbb_user->display_name;
$wpbb_bio    = ( ! isset( $attributes['showBio'] ) || ! empty( $attributes['showBio'] ) ) ? wp_kses_post( get_the_author_meta( 'description', $wpbb_user_id ) ) : '';
$wpbb_site   = ( ! isset( $attributes['showWebsite'] ) || ! empty( $attributes['showWebsite'] ) ) ? esc_url( $wpbb_user->user_url ) : '';
$wpbb_posts  = ( ! isset( $attributes['showPostsLink'] ) || ! empty( $attributes['showPostsLink'] ) ) ? get_author_posts_url( $wpbb_user_id ) : '';
$wpbb_more   = wpbb_attr( $attributes, 'postsLinkText', __( 'View all posts', 'brigade-blocks-addons' ) );

// Fetched at 2× for sharp retina display; the rendered size comes from --wpbb-avatar in CSS.
$wpbb_avatar = get_avatar( $wpbb_user_id, $wpbb_size * 2, '', '', array( 'class' => 'wpbb-author__avatar' ) );

$wpbb_wrapper = get_block_wrapper_attributes(
	array( 'class' => wpbb_classes( array( 'wpbb-author', 'is-layout-' . $wpbb_layout, 'is-style-' . $wpbb_style ) ) )
);
?>
<aside <?php echo wp_kses_data( $wpbb_wrapper ); ?> aria-label="<?php echo esc_attr( sprintf( /* translators: %s: author name */ __( 'About %s', 'brigade-blocks-addons' ), $wpbb_name ) ); ?>">
	<?php if ( $wpbb_avatar ) : ?>
		<div class="wpbb-author__media" style="<?php echo esc_attr( '--wpbb-avatar:' . $wpbb_size . 'px' ); ?>"><?php echo wp_kses( $wpbb_avatar, wpbb_allowed_html() ); ?></div>
	<?php endif; ?>
	<div class="wpbb-author__body">
		<?php if ( '' !== $wpbb_label ) : ?>
			<span class="wpbb-author__label"><?php echo esc_html( $wpbb_label ); ?></span>
		<?php endif; ?>
		<p class="wpbb-author__name"><?php echo esc_html( $wpbb_name ); ?></p>
		<?php if ( '' !== trim( wp_strip_all_tags( $wpbb_bio ) ) ) : ?>
			<div class="wpbb-author__bio"><?php echo wp_kses( wpautop( $wpbb_bio ), wpbb_allowed_html() ); ?></div>
		<?php endif; ?>
		<?php if ( $wpbb_site || $wpbb_posts ) : ?>
			<div class="wpbb-author__links">
				<?php if ( $wpbb_posts ) : ?>
					<a class="wpbb-author__posts" href="<?php echo esc_url( $wpbb_posts ); ?>"><?php echo esc_html( $wpbb_more ); ?><?php echo wp_kses( wpbb_icon( 'arrow-right', array( 'size' => 16 ) ), wpbb_allowed_html() ); ?></a>
				<?php endif; ?>
				<?php if ( $wpbb_site ) : ?>
					<a class="wpbb-author__site" href="<?php echo esc_url( $wpbb_site ); ?>" rel="noopener nofollow" target="_blank"><?php echo wp_kses( wpbb_icon( 'globe', array( 'size' => 16 ) ), wpbb_allowed_html() ); ?><?php echo esc_html( wp_parse_url( $wpbb_site, PHP_URL_HOST ) ); ?><span class="wpbb-sr-only"><?php esc_html_e( '(opens in a new tab)', 'brigade-blocks-addons' ); ?></span></a>
				<?php endif; ?>
			</div>
		<?php endif; ?>
	</div>
</aside>
