<?php
/**
 * Settings screen view.
 *
 * @package WPBB
 *
 * @var array  $modules        All modules.
 * @var array  $available      Available modules.
 * @var array  $planned        Planned modules.
 * @var array  $by_module      Discovered blocks grouped by module.
 * @var int    $active_blocks  Count of active blocks.
 * @var int    $active_modules Count of active modules.
 * @var array  $discovered     Every block with a switch.
 * @var int    $planned_blocks Count of roadmap blocks.
 * @var string $typography     Typography setting.
 * @var string     $pro_state      Pro state: active, incompatible, inactive or missing.
 * @var array|null $pro_action     Action that unlocks Pro blocks (label, url, external).
 * @var array      $pro_modules    Slugs of installed Pro modules (slug => true).
 * @var array      $locked_modules Pro modules that are not installed, from the catalogue.
 * @var array      $locked_blocks  Pro blocks not installed, by free module slug.
 * @var \WPBB\Admin\Admin $this
 */

use WPBB\Settings;
use WPBB\Pro;
use WPBB\BTDS\UI;
use WPBB\BTDS\Icons;
use WPBB\BTDS\Kit;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wpbb_option = Settings::OPTION;

/**
 * A module's icon in its colored square. Module icons come from the block icon library,
 * so modules added through the wpbb_modules filter keep theirs.
 *
 * @param string $icon Icon slug.
 * @return void
 */
$wpbb_tile = static function ( $icon ) {
	echo '<span class="btds-tile" aria-hidden="true">' . wp_kses( wpbb_icon( $icon, array( 'size' => 20 ) ), wpbb_allowed_html() ) . '</span>';
};

/**
 * A block people can switch on or off.
 *
 * @param string $name  Block name.
 * @param array  $block Block data.
 * @param bool   $on    Whether it is on.
 * @return void
 */
$wpbb_chip = static function ( $name, array $block, $on ) use ( $wpbb_option ) {
	?>
	<label class="btds-chip" title="<?php echo esc_attr( $block['description'] ); ?>">
		<input type="checkbox" name="<?php echo esc_attr( $wpbb_option ); ?>[enabled_blocks][]" value="<?php echo esc_attr( $name ); ?>" <?php checked( $on ); ?> data-wpbb-block />
		<span class="btds-chip__mark"><?php Icons::show( 'check', 14 ); ?></span>
		<span><?php echo esc_html( $block['title'] ); ?></span>
		<?php
		if ( Pro::is_pro_block( $name ) ) {
			UI::badge( __( 'Pro', 'brigade-blocks-addons' ), 'pro' );
		}
		?>
	</label>
	<?php
};

/**
 * A Pro block that is not installed: visible, badged, not selectable.
 *
 * @param string $title       Block title.
 * @param string $describedby ID of the text explaining how to get it.
 * @return void
 */
$wpbb_locked_chip = static function ( $title, $describedby ) {
	?>
	<label class="btds-chip" title="<?php esc_attr_e( 'Available in Brigade Blocks Addons Pro', 'brigade-blocks-addons' ); ?>">
		<input type="checkbox" disabled aria-describedby="<?php echo esc_attr( $describedby ); ?>" />
		<?php Icons::show( 'lock', 14 ); ?>
		<span><?php echo esc_html( $title ); ?></span>
		<?php UI::badge( __( 'Pro', 'brigade-blocks-addons' ), 'pro' ); ?>
	</label>
	<?php
};

/**
 * Why Pro blocks are locked, and the one action that fixes it.
 *
 * @param string $id ID for aria-describedby.
 * @return void
 */
$wpbb_pro_footer = static function ( $id ) use ( $pro_state, $pro_action ) {
	if ( 'inactive' === $pro_state ) {
		$text = __( 'Brigade Blocks Addons Pro is installed but not active.', 'brigade-blocks-addons' );
	} elseif ( 'incompatible' === $pro_state ) {
		$text = __( 'Update Brigade Blocks Addons Pro to use these blocks with this version.', 'brigade-blocks-addons' );
	} else {
		$text = __( 'Available in Brigade Blocks Addons Pro.', 'brigade-blocks-addons' );
	}
	echo '<div class="wpbb-locked"><p class="btds-help" id="' . esc_attr( $id ) . '">';
	Icons::show( 'lock', 16 );
	echo '<span>' . esc_html( $text ) . '</span></p>';
	if ( $pro_action ) {
		UI::button(
			$pro_action['label'],
			array(
				'size'    => 'small',
				'href'    => $pro_action['url'],
				'new_tab' => $pro_action['external'],
			)
		);
	}
	echo '</div>';
};
?>
<div class="btds-page">
	<?php
	settings_errors();
	Kit::page_head(
		array(
			'title' => __( 'Brigade Blocks', 'brigade-blocks-addons' ),
			'text'  => __( 'Enable what you need. Disable what you don’t. Disabled modules register no blocks, scripts or styles.', 'brigade-blocks-addons' ),
		)
	);
	?>

	<div class="btds-grid btds-grid--stats">
		<?php
		UI::stat(
			__( 'Active modules', 'brigade-blocks-addons' ),
			$active_modules,
			array(
				'icon'  => 'layers',
				/* translators: %d: number of modules */
				'note'  => sprintf( __( 'of %d', 'brigade-blocks-addons' ), count( $available ) ),
				'attrs' => array( 'data-wpbb-stat' => 'activeModules' ),
			)
		);
		UI::stat(
			__( 'Active blocks', 'brigade-blocks-addons' ),
			$active_blocks,
			array(
				'icon'  => 'grid',
				/* translators: %d: number of blocks */
				'note'  => sprintf( __( 'of %d', 'brigade-blocks-addons' ), count( $discovered ) ),
				'attrs' => array( 'data-wpbb-stat' => 'activeBlocks' ),
			)
		);
		UI::stat(
			__( 'On the roadmap', 'brigade-blocks-addons' ),
			$planned_blocks,
			array(
				'icon' => 'clock',
				'note' => __( 'blocks planned', 'brigade-blocks-addons' ),
			)
		);
		?>
	</div>

	<form method="post" action="options.php" class="btds-stack" data-wpbb-settings-form data-btds-guard>
		<?php settings_fields( Settings::GROUP ); ?>
		<input type="hidden" name="<?php echo esc_attr( $wpbb_option ); ?>[wpbb_form]" value="1" />

		<section class="btds-section wpbb-section" id="wpbb-modules" aria-labelledby="wpbb-modules-heading">
			<div>
				<h2 class="btds-section-title" id="wpbb-modules-heading"><?php esc_html_e( 'Modules', 'brigade-blocks-addons' ); ?></h2>
				<p class="btds-help"><?php esc_html_e( 'Switch a module off to remove all of its blocks from the editor and the front end. Content already saved in your posts is kept and comes back when you switch the module on again.', 'brigade-blocks-addons' ); ?></p>
			</div>

			<div class="btds-grid btds-grid--2 wpbb-modules">
				<?php foreach ( $available as $wpbb_slug => $wpbb_module ) : ?>
					<?php
					$wpbb_on     = $this->modules->is_switched_on( $wpbb_slug );
					$wpbb_blocks = isset( $by_module[ $wpbb_slug ] ) ? $by_module[ $wpbb_slug ] : array();
					$wpbb_locked = isset( $locked_blocks[ $wpbb_slug ] ) ? $locked_blocks[ $wpbb_slug ] : array();
					$wpbb_on_cnt = count( array_filter( array_keys( $wpbb_blocks ), array( $this->blocks, 'is_switched_on' ) ) );
					$wpbb_id     = 'wpbb-module-' . $wpbb_slug;
					?>
					<article class="btds-card wpbb-module<?php echo esc_attr( $wpbb_on ? '' : ' is-off' ); ?>" data-wpbb-module="<?php echo esc_attr( $wpbb_slug ); ?>">
						<div class="wpbb-module__head">
							<?php $wpbb_tile( $wpbb_module['icon'] ); ?>
							<div class="btds-card__heading">
								<div class="wpbb-module__title">
									<h3 class="btds-card-title" id="<?php echo esc_attr( $wpbb_id ); ?>-title"><?php echo esc_html( $wpbb_module['label'] ); ?></h3>
									<?php
									if ( isset( $pro_modules[ $wpbb_slug ] ) ) {
										UI::badge( __( 'Pro', 'brigade-blocks-addons' ), 'pro' );
									}
									?>
								</div>
								<p class="btds-help" data-wpbb-module-meta>
									<?php
									/* translators: 1: enabled blocks, 2: total blocks */
									echo esc_html( sprintf( __( '%1$d of %2$d blocks on', 'brigade-blocks-addons' ), $wpbb_on_cnt, count( $wpbb_blocks ) ) );
									?>
								</p>
							</div>
							<label class="btds-switch">
								<input type="checkbox" role="switch" name="<?php echo esc_attr( $wpbb_option ); ?>[modules][<?php echo esc_attr( $wpbb_slug ); ?>]" value="1" <?php checked( $wpbb_on ); ?> aria-labelledby="<?php echo esc_attr( $wpbb_id ); ?>-title" data-wpbb-module-toggle />
							</label>
						</div>
						<p class="btds-help"><?php echo esc_html( $wpbb_module['description'] ); ?></p>

						<?php
						if ( ! $wpbb_module['met'] && ! empty( $wpbb_module['requires']['label'] ) ) {
							/* translators: %s: required plugin name */
							UI::alert( 'warning', sprintf( __( 'Requires %s to be installed and active. Its blocks stay unregistered until then.', 'brigade-blocks-addons' ), $wpbb_module['requires']['label'] ) );
						}
						?>

						<?php if ( $wpbb_blocks || $wpbb_locked ) : ?>
							<fieldset class="btds-chips">
								<legend class="btds-sr">
									<?php
									/* translators: %s: module name */
									echo esc_html( sprintf( __( '%s blocks', 'brigade-blocks-addons' ), $wpbb_module['label'] ) );
									?>
								</legend>
								<?php
								foreach ( $wpbb_blocks as $wpbb_name => $wpbb_block ) {
									$wpbb_chip( $wpbb_name, $wpbb_block, $this->blocks->is_switched_on( $wpbb_name ) );
								}
								foreach ( $wpbb_locked as $wpbb_block ) {
									$wpbb_locked_chip( $wpbb_block['title'], $wpbb_id . '-pro' );
								}
								?>
							</fieldset>
						<?php endif; ?>

						<div class="wpbb-module__foot">
							<?php
							if ( $wpbb_locked ) {
								$wpbb_pro_footer( $wpbb_id . '-pro' );
							}
							?>
							<?php if ( $wpbb_module['planned'] ) : ?>
								<p class="btds-help">
									<?php
									/* translators: %s: comma-separated block names */
									echo esc_html( sprintf( __( 'Coming next: %s', 'brigade-blocks-addons' ), implode( ', ', $wpbb_module['planned'] ) ) );
									?>
								</p>
							<?php endif; ?>
							<?php if ( $wpbb_blocks ) : ?>
								<div class="btds-row">
									<?php
									foreach ( array(
										'on'  => __( 'Enable all', 'brigade-blocks-addons' ),
										'off' => __( 'Disable all', 'brigade-blocks-addons' ),
									) as $wpbb_bulk => $wpbb_label ) {
										UI::button(
											$wpbb_label,
											array(
												'size'  => 'small',
												'attrs' => array(
													'data-wpbb-bulk'   => $wpbb_bulk,
													'aria-describedby' => $wpbb_id . '-title',
												),
											)
										);
									}
									?>
								</div>
							<?php endif; ?>
						</div>
					</article>
				<?php endforeach; ?>

				<?php foreach ( $locked_modules as $wpbb_slug => $wpbb_module ) : ?>
					<?php $wpbb_id = 'wpbb-module-' . $wpbb_slug; ?>
					<article class="btds-card wpbb-module is-off" data-wpbb-locked-module="<?php echo esc_attr( $wpbb_slug ); ?>">
						<div class="wpbb-module__head">
							<?php $wpbb_tile( isset( $wpbb_module['icon'] ) ? $wpbb_module['icon'] : 'layers' ); ?>
							<div class="btds-card__heading">
								<div class="wpbb-module__title">
									<h3 class="btds-card-title" id="<?php echo esc_attr( $wpbb_id ); ?>-title"><?php echo esc_html( $wpbb_module['label'] ); ?></h3>
									<?php UI::badge( __( 'Pro', 'brigade-blocks-addons' ), 'pro' ); ?>
								</div>
								<p class="btds-help">
									<?php
									/* translators: %d: number of blocks */
									echo esc_html( sprintf( _n( '%d Pro block', '%d Pro blocks', count( $wpbb_module['blocks'] ), 'brigade-blocks-addons' ), count( $wpbb_module['blocks'] ) ) );
									?>
								</p>
							</div>
							<label class="btds-switch">
								<input type="checkbox" role="switch" disabled aria-labelledby="<?php echo esc_attr( $wpbb_id ); ?>-title" aria-describedby="<?php echo esc_attr( $wpbb_id ); ?>-pro" />
							</label>
						</div>
						<p class="btds-help"><?php echo esc_html( $wpbb_module['description'] ); ?></p>
						<?php if ( $wpbb_module['blocks'] ) : ?>
							<fieldset class="btds-chips" disabled>
								<legend class="btds-sr">
									<?php
									/* translators: %s: module name */
									echo esc_html( sprintf( __( '%s blocks', 'brigade-blocks-addons' ), $wpbb_module['label'] ) );
									?>
								</legend>
								<?php
								foreach ( $wpbb_module['blocks'] as $wpbb_block ) {
									$wpbb_locked_chip( $wpbb_block['title'], $wpbb_id . '-pro' );
								}
								?>
							</fieldset>
						<?php endif; ?>
						<div class="wpbb-module__foot"><?php $wpbb_pro_footer( $wpbb_id . '-pro' ); ?></div>
					</article>
				<?php endforeach; ?>
			</div>
		</section>

		<section class="btds-section wpbb-section" id="wpbb-design" aria-labelledby="wpbb-design-heading">
			<div>
				<h2 class="btds-section-title" id="wpbb-design-heading"><?php esc_html_e( 'Design', 'brigade-blocks-addons' ); ?></h2>
				<p class="btds-help"><?php esc_html_e( 'Blocks use the Dinox style system: coral accent, ink headings, 6px corners. Themes can override any token with CSS custom properties (--wpbb-brand, --wpbb-radius, …).', 'brigade-blocks-addons' ); ?></p>
			</div>
			<fieldset class="btds-card">
				<legend class="btds-sr"><?php esc_html_e( 'Block typography', 'brigade-blocks-addons' ); ?></legend>
				<span class="btds-card-title" aria-hidden="true"><?php esc_html_e( 'Block typography', 'brigade-blocks-addons' ); ?></span>
				<div class="btds-choices">
					<?php
					foreach ( array(
						'donix' => array( __( 'Dinox — Urbanist', 'brigade-blocks-addons' ), __( 'Loads the bundled Urbanist font from your own server, only on pages that use a block.', 'brigade-blocks-addons' ) ),
						'theme' => array( __( 'Inherit from theme', 'brigade-blocks-addons' ), __( 'Blocks use your theme’s fonts. No font files are loaded.', 'brigade-blocks-addons' ) ),
					) as $wpbb_value => $wpbb_text ) :
						?>
						<label class="btds-check">
							<input type="radio" name="<?php echo esc_attr( $wpbb_option ); ?>[typography]" value="<?php echo esc_attr( $wpbb_value ); ?>" <?php checked( $wpbb_value, $typography ); ?> />
							<span class="btds-card__heading"><strong><?php echo esc_html( $wpbb_text[0] ); ?></strong><span class="btds-help"><?php echo esc_html( $wpbb_text[1] ); ?></span></span>
						</label>
					<?php endforeach; ?>
				</div>
			</fieldset>
		</section>

		<?php if ( $planned ) : ?>
			<section class="btds-section wpbb-section" id="wpbb-roadmap" aria-labelledby="wpbb-roadmap-heading">
				<div>
					<h2 class="btds-section-title" id="wpbb-roadmap-heading"><?php esc_html_e( 'Roadmap', 'brigade-blocks-addons' ); ?></h2>
					<p class="btds-help"><?php esc_html_e( 'These modules ship in upcoming releases. Each arrives as an independent module you can switch on or off.', 'brigade-blocks-addons' ); ?></p>
				</div>
				<div class="btds-grid btds-grid--2">
					<?php foreach ( $planned as $wpbb_module ) : ?>
						<article class="btds-card wpbb-module is-off">
							<div class="wpbb-module__head">
								<?php $wpbb_tile( $wpbb_module['icon'] ); ?>
								<div class="btds-card__heading">
									<h3 class="btds-card-title"><?php echo esc_html( $wpbb_module['label'] ); ?></h3>
									<p class="btds-help"><?php echo esc_html( $wpbb_module['description'] ); ?></p>
								</div>
								<?php UI::badge( __( 'Planned', 'brigade-blocks-addons' ) ); ?>
							</div>
							<?php if ( $wpbb_module['planned'] ) : ?>
								<p class="btds-help"><?php echo esc_html( implode( ', ', $wpbb_module['planned'] ) ); ?></p>
							<?php endif; ?>
						</article>
					<?php endforeach; ?>
				</div>
			</section>
		<?php endif; ?>

		<p class="btds-help"><?php esc_html_e( 'Changes apply to the editor and the front end as soon as you save.', 'brigade-blocks-addons' ); ?></p>
		<?php UI::save_bar( __( 'Save changes', 'brigade-blocks-addons' ) ); ?>
	</form>
</div>
