<?php
/**
 * Counter — server render.
 *
 * The final value is in the HTML (SEO, no-JS, reduced motion); view.js animates the
 * visible copy from `start` when the counter scrolls into view. Screen readers get the
 * final value once, from the visually hidden copy.
 *
 * @package WPBB
 *
 * @var array $attributes Block attributes.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_end       = (float) wpbb_attr( $attributes, 'end', 0 );
$wpbb_start     = (float) wpbb_attr( $attributes, 'start', 0 );
$wpbb_decimals  = max( 0, min( 3, (int) wpbb_attr( $attributes, 'decimals', 0 ) ) );
$wpbb_separator = wpbb_enum( isset( $attributes['separator'] ) ? $attributes['separator'] : ',', array( ',', '.', ' ', '' ) );
$wpbb_duration  = max( 300, min( 6000, (int) wpbb_attr( $attributes, 'duration', 2000 ) ) );
$wpbb_prefix    = wp_strip_all_tags( wpbb_attr( $attributes, 'prefix' ) );
$wpbb_suffix    = wp_strip_all_tags( wpbb_attr( $attributes, 'suffix' ) );
$wpbb_title     = wp_strip_all_tags( wpbb_attr( $attributes, 'title' ) );
$wpbb_layout    = wpbb_enum( wpbb_attr( $attributes, 'layout' ), array( 'stacked', 'inline' ) );
$wpbb_align     = wpbb_enum( wpbb_attr( $attributes, 'textAlign' ), array( 'center', 'left' ) );
$wpbb_color     = wpbb_enum( wpbb_attr( $attributes, 'numberColor' ), array( 'ink', 'brand' ) );

// Mirrors format.js: "." thousands separator pairs with a "," decimal point.
$wpbb_point  = '.' === $wpbb_separator ? ',' : '.';
$wpbb_number = number_format( $wpbb_end, $wpbb_decimals, $wpbb_point, $wpbb_separator );

$wpbb_badge = wpbb_badge(
	array(
		'icon'      => wpbb_attr( $attributes, 'icon' ),
		'iconStyle' => wpbb_attr( $attributes, 'iconStyle', 'warm' ),
		'iconSize'  => 24,
		'badgeSize' => 56,
	)
);

$wpbb_wrapper = get_block_wrapper_attributes(
	array(
		'class' => wpbb_classes( array( 'wpbb-counter', 'is-layout-' . $wpbb_layout, 'has-text-align-' . $wpbb_align, 'is-number-' . $wpbb_color ) ),
	)
);
?>
<div <?php echo wp_kses_data( $wpbb_wrapper ); ?>>
	<?php echo wp_kses( $wpbb_badge, wpbb_allowed_html() ); ?>
	<div class="wpbb-counter__body">
		<span class="wpbb-counter__number" aria-hidden="true"><?php echo esc_html( $wpbb_prefix ); ?><span class="wpbb-counter__value" data-start="<?php echo esc_attr( $wpbb_start ); ?>" data-end="<?php echo esc_attr( $wpbb_end ); ?>" data-decimals="<?php echo esc_attr( $wpbb_decimals ); ?>" data-separator="<?php echo esc_attr( $wpbb_separator ); ?>" data-duration="<?php echo esc_attr( $wpbb_duration ); ?>"><?php echo esc_html( $wpbb_number ); ?></span><?php echo esc_html( $wpbb_suffix ); ?></span>
		<span class="wpbb-sr-only"><?php echo esc_html( $wpbb_prefix . $wpbb_number . $wpbb_suffix . ( '' !== $wpbb_title ? ' ' . $wpbb_title : '' ) ); ?></span>
		<?php if ( '' !== $wpbb_title ) : ?>
			<p class="wpbb-counter__title" aria-hidden="true"><?php echo esc_html( $wpbb_title ); ?></p>
		<?php endif; ?>
	</div>
</div>
