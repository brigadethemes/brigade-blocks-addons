<?php
namespace WPBB\BTDS;

defined( 'ABSPATH' ) || exit;

/**
 * Loads BTDS on the plugin's own screens and draws the dashboard around them.
 *
 * $kit = new Kit( new Identity( array( … ) ), plugin_dir_url( __FILE__ ) . 'btds/' );
 * add_action( 'admin_enqueue_scripts', function ( $hook ) use ( $kit ) {
 *     if ( 'toplevel_page_my-plugin' === $hook ) { $kit->enqueue(); }
 * } );
 */
final class Kit {

	const VERSION = '1.2.0';
	const SCOPE   = 'BlocksAddons';

	private $identity;
	private $url;

	public function __construct( Identity $identity, $url ) {
		$this->identity = $identity;
		$this->url      = trailingslashit( $url );
	}

	public function identity() {
		return $this->identity;
	}

	/** Script and style handle, unique per plugin. */
	public static function handle() {
		return 'btds-' . strtolower( self::SCOPE );
	}

	private function asset_version( $file ) {
		$time = @filemtime( __DIR__ . '/' . $file ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged -- a missing file falls back to the version.
		return $time ? self::VERSION . '.' . $time : self::VERSION;
	}

	/** Call only on the plugin's own screens. */
	public function enqueue( array $args = array() ) {
		wp_enqueue_style( self::handle(), $this->url . 'btds.css', array(), $this->asset_version( 'btds.css' ) );
		wp_add_inline_style( self::handle(), $this->identity->css() );
		wp_enqueue_script( self::handle(), $this->url . 'btds.js', array(), $this->asset_version( 'btds.js' ), true );
		if ( isset( $args['app'] ) ) {
			wp_add_inline_script( self::handle(), 'window.BTDS.' . self::SCOPE . '.app = ' . wp_json_encode( $this->app( (array) $args['app'] ) ) . ';' );
		}
		if ( ! empty( $args['ajax'] ) ) {
			wp_enqueue_script( self::handle() . '-ajax', $this->url . 'btds-ajax.js', array( self::handle() ), $this->asset_version( 'btds-ajax.js' ), true );
		}
		if ( ! empty( $args['media'] ) ) {
			wp_enqueue_media();
		}
		add_filter( 'admin_body_class', array( __CLASS__, 'body_class' ) );
	}

	public static function body_class( $classes ) {
		return $classes . ' btds-screen-' . strtolower( self::SCOPE );
	}

	/** Words the script needs, translated by the plugin. */
	private static function words() {
		return array(
			'close'       => __( 'Dismiss', 'brigade-blocks-addons' ),
			'cancel'      => __( 'Cancel', 'brigade-blocks-addons' ),
			'confirm'     => __( 'Continue', 'brigade-blocks-addons' ),
			'title'       => __( 'Are you sure?', 'brigade-blocks-addons' ),
			'leave'       => __( 'Leave without saving?', 'brigade-blocks-addons' ),
			'leaveText'   => __( 'Your changes on this screen will be lost.', 'brigade-blocks-addons' ),
			'leaveButton' => __( 'Leave', 'brigade-blocks-addons' ),
			'table'       => __( 'Table', 'brigade-blocks-addons' ),
			'copied'      => __( 'Copied', 'brigade-blocks-addons' ),
			/* translators: %d: number of selected items */
			'selected'    => __( '%d selected', 'brigade-blocks-addons' ),
			/* translators: %d: page number */
			'page'        => __( 'Page %d', 'brigade-blocks-addons' ),
			'none'        => __( 'None selected', 'brigade-blocks-addons' ),
			'show'        => __( 'Show', 'brigade-blocks-addons' ),
			'hide'        => __( 'Hide', 'brigade-blocks-addons' ),
			'expand'      => __( 'Expand menu', 'brigade-blocks-addons' ),
			'collapse'    => __( 'Collapse menu', 'brigade-blocks-addons' ),
		);
	}

	/**
	 * What react/shell.js needs to draw the same frame. Used by enqueue( array( 'app' => array( 'icons' => array( … ) ) ) ).
	 *
	 * @param array $args icons: names of the icons the screens use.
	 */
	private function app( array $args ) {
		$id    = $this->identity;
		$icons = array_merge( array( 'menu', 'collapse', 'external', $id->get( 'icon' ) ), isset( $args['icons'] ) ? $args['icons'] : array() );
		$app   = array(
			'icons' => Icons::paths( $icons ),
			'words' => array(
				'menu'       => __( 'Menu', 'brigade-blocks-addons' ),
				'breadcrumb' => __( 'Breadcrumb', 'brigade-blocks-addons' ),
				/* translators: %s: plugin name */
				'sections'   => sprintf( __( '%s sections', 'brigade-blocks-addons' ), $id->get( 'name' ) ),
				'collapse'   => __( 'Collapse menu', 'brigade-blocks-addons' ),
				'free'       => __( 'Free', 'brigade-blocks-addons' ),
				'pro'        => __( 'Pro', 'brigade-blocks-addons' ),
				'new_tab'    => __( '(opens in a new tab)', 'brigade-blocks-addons' ),
				/* translators: 1: plugin name, 2: version, 3: author */
				'credit'     => sprintf( __( '%1$s %2$s by %3$s', 'brigade-blocks-addons' ), $id->get( 'name' ), $id->get( 'version' ), $id->get( 'author' ) ),
			),
			'links' => array(),
		);
		foreach ( array( 'name', 'version', 'icon', 'logo', 'edition', 'home_url' ) as $key ) {
			$app[ $key ] = $id->get( $key );
		}
		foreach ( self::footer_links() as $key => $label ) {
			if ( $id->get( $key ) ) {
				$app['links'][] = array(
					'label' => $label,
					'url'   => esc_url_raw( $id->get( $key ) ),
				);
			}
		}
		return $app;
	}

	/**
	 * For dashboards built in React: prints the empty wrapper, and React draws the frame inside it.
	 *
	 * @param string $id      Id of the element React mounts on.
	 * @param string $loading Shown until the script has started.
	 */
	public static function mount( $id, $loading = '' ) {
		echo '<div';
		UI::attrs(
			array(
				'class'           => 'btds',
				'data-btds'       => self::SCOPE,
				'data-btds-theme' => 'light',
				'data-btds-words' => wp_json_encode( self::words() ),
			)
		);
		echo '><hr class="wp-header-end" /><div class="btds-app" id="' . esc_attr( $id ) . '"><p class="btds-app__loading">' . esc_html( $loading ) . '</p></div></div>';
	}

	/**
	 * Opens the dashboard: header, sidebar and content column.
	 *
	 * @param array $args {
	 *     nav:    array of sections: array( 'label' => '', 'items' => array( array(
	 *                 'key', 'label', 'icon', 'url', 'current' => bool, 'count' => int, 'pro' => bool,
	 *                 'external' => bool, 'attrs' => array(), 'sub' => array( array( 'label', 'url', 'active', 'attrs' ) ) ) ) )
	 *     crumbs: array of array( 'label', 'url', 'attrs' ); the last one is the current page
	 *     tools:  callable that prints header buttons
	 *     search: callable that prints the header search
	 *     attrs:  extra attributes for the wrapper
	 *     brand:  extra attributes for the logo link
	 *     theme:  'light' or 'dark'
	 * }
	 */
	public function open( array $args = array() ) {
		$args = array_merge(
			array(
				'nav'    => array(),
				'crumbs' => array(),
				'tools'  => null,
				'search' => null,
				'attrs'  => array(),
				'brand'  => array(),
				'theme'  => 'light',
				'class'  => '',
			),
			$args
		);
		$id   = $this->identity;
		$name = $id->get( 'name' );
		echo '<div';
		UI::attrs(
			array_merge(
				array(
					'class'           => trim( 'btds ' . $args['class'] ),
					'data-btds'       => self::SCOPE,
					'data-btds-theme' => 'dark' === $args['theme'] ? 'dark' : 'light',
					'data-btds-words' => wp_json_encode( self::words() ),
				),
				$args['attrs']
			)
		);
		echo '>';
		?>
		<?php // Plain divs: WordPress already wraps this page in its main landmark. ?>
		<div class="btds-header">
			<?php if ( $args['nav'] ) : ?>
				<button type="button" class="btds-btn btds-btn--ghost btds-btn--icon btds-menu-button" data-btds-mobile-menu aria-expanded="false" aria-controls="btds-sidebar" aria-label="<?php esc_attr_e( 'Menu', 'brigade-blocks-addons' ); ?>"><?php Icons::show( 'menu' ); ?></button>
			<?php endif; ?>
			<a
			<?php
			UI::attrs(
				array_merge(
					array(
						'class' => 'btds-brand',
						'href'  => $id->get( 'home_url' ),
					),
					$args['brand']
				)
			);
			?>
				>
				<span class="btds-brand__logo" aria-hidden="true">
					<?php if ( $id->get( 'logo' ) ) : ?>
						<img src="<?php echo esc_url( $id->get( 'logo' ) ); ?>" alt="" width="32" height="32" />
					<?php else : ?>
						<?php Icons::show( $id->get( 'icon' ) ); ?>
					<?php endif; ?>
				</span>
				<span class="btds-brand__name"><?php echo esc_html( $name ); ?></span>
			</a>
			<?php if ( $id->get( 'edition' ) ) : ?>
				<span class="btds-badge<?php echo 'pro' === $id->get( 'edition' ) ? ' btds-badge--pro' : ''; ?> btds-header__wide"><?php echo 'pro' === $id->get( 'edition' ) ? esc_html__( 'Pro', 'brigade-blocks-addons' ) : esc_html__( 'Free', 'brigade-blocks-addons' ); ?></span>
			<?php endif; ?>
			<?php if ( $args['crumbs'] ) : ?>
				<nav class="btds-crumbs" aria-label="<?php esc_attr_e( 'Breadcrumb', 'brigade-blocks-addons' ); ?>"><?php self::crumbs( $args['crumbs'] ); ?></nav>
			<?php endif; ?>
			<div class="btds-header__tools">
				<?php
				if ( is_callable( $args['search'] ) ) {
					call_user_func( $args['search'] );
				}
				if ( is_callable( $args['tools'] ) ) {
					call_user_func( $args['tools'] );
				}
				?>
			</div>
		</div>
		<div class="btds-body">
			<?php $this->sidebar( $args['nav'] ); ?>
			<div class="btds-content">
				<div class="btds-content__inner">
					<?php // WordPress moves admin notices to right after this line. ?>
					<hr class="wp-header-end" />
		<?php
	}

	/** The breadcrumb list. Separate, so an AJAX screen can replace it. */
	public static function crumbs( array $crumbs ) {
		echo '<ol data-btds-crumbs>';
		foreach ( $crumbs as $i => $c ) {
			$last = count( $crumbs ) - 1 === $i;
			echo '<li>';
			if ( $last || empty( $c['url'] ) ) {
				echo '<span' . ( $last ? ' aria-current="page"' : '' ) . '>' . esc_html( $c['label'] ) . '</span>';
			} else {
				echo '<a';
				UI::attrs( array_merge( array( 'href' => $c['url'] ), isset( $c['attrs'] ) ? $c['attrs'] : array() ) );
				echo '>' . esc_html( $c['label'] ) . '</a>';
			}
			echo '</li>';
		}
		echo '</ol>';
	}

	private function sidebar( array $sections ) {
		if ( ! $sections ) {
			return;
		}
		/* translators: %s: plugin name */
		$label = sprintf( __( '%s sections', 'brigade-blocks-addons' ), $this->identity->get( 'name' ) );
		?>
		<div class="btds-sidebar" id="btds-sidebar">
			<nav class="btds-nav" aria-label="<?php echo esc_attr( $label ); ?>">
				<?php foreach ( $sections as $section ) : ?>
					<div class="btds-nav__section">
						<?php if ( ! empty( $section['label'] ) ) : ?>
							<div class="btds-nav__heading"><?php echo esc_html( $section['label'] ); ?></div>
						<?php endif; ?>
						<ul>
							<?php
							foreach ( $section['items'] as $item ) {
								$this->nav_item( $item );
							}
							?>
						</ul>
					</div>
				<?php endforeach; ?>
			</nav>
			<div class="btds-sidebar__foot">
				<button type="button" class="btds-sidebar__collapse" data-btds-collapse data-btds-tip-mini aria-controls="btds-sidebar" aria-expanded="true"><?php Icons::show( 'collapse' ); ?><span><?php esc_html_e( 'Collapse menu', 'brigade-blocks-addons' ); ?></span></button>
			</div>
		</div>
		<?php
	}

	private function nav_item( array $item ) {
		$item = array_merge(
			array(
				'key'      => '',
				'label'    => '',
				'icon'     => '',
				'url'      => '#',
				'current'  => false,
				'count'    => 0,
				'pro'      => false,
				'external' => false,
				'attrs'    => array(),
				'sub'      => array(),
			),
			$item
		);
		$sub  = 'btds-sub-' . sanitize_html_class( $item['key'] );
		echo '<li class="btds-nav__item' . ( $item['sub'] ? ' has-sub' : '' ) . '"><a';
		UI::attrs(
			array_merge(
				array(
					'class'              => 'btds-nav__link' . ( $item['current'] ? ' is-current' : '' ),
					'href'               => $item['url'],
					'aria-current'       => $item['current'] ? 'page' : null,
					'data-btds-tip'      => $item['label'],
					'data-btds-tip-mini' => true,
				),
				$item['attrs']
			)
		);
		echo '>';
		Icons::show( $item['icon'] );
		echo '<span class="btds-nav__label">' . esc_html( $item['label'] ) . '</span>';
		if ( $item['pro'] ) {
			UI::badge( __( 'Pro', 'brigade-blocks-addons' ), 'pro' );
		} elseif ( $item['count'] ) {
			UI::badge( number_format_i18n( $item['count'] ) );
		}
		if ( $item['external'] ) {
			echo '<span class="btds-nav__ext">';
			Icons::show( 'external', 14 );
			echo '</span><span class="btds-sr">' . esc_html__( '(leaves this dashboard)', 'brigade-blocks-addons' ) . '</span>';
		}
		echo '</a>';
		if ( $item['sub'] ) {
			/* translators: %s: section name */
			echo '<button type="button" class="btds-nav__toggle" aria-expanded="false" aria-controls="' . esc_attr( $sub ) . '" aria-label="' . esc_attr( sprintf( __( 'Pages in %s', 'brigade-blocks-addons' ), $item['label'] ) ) . '">';
			Icons::show( 'chevron', 16 );
			echo '</button><ul class="btds-nav__sub" id="' . esc_attr( $sub ) . '" hidden>';
			foreach ( $item['sub'] as $s ) {
				echo '<li><a';
				UI::attrs(
					array_merge(
						array(
							'href'         => $s['url'],
							'class'        => ! empty( $s['active'] ) ? 'is-active' : null,
							'aria-current' => ! empty( $s['active'] ) ? 'page' : null,
						),
						isset( $s['attrs'] ) ? $s['attrs'] : array()
					)
				);
				echo '>' . esc_html( $s['label'] ) . '</a></li>';
			}
			echo '</ul>';
		}
		echo '</li>';
	}

	private static function footer_links() {
		return array(
			'docs_url'      => __( 'Documentation', 'brigade-blocks-addons' ),
			'support_url'   => __( 'Support', 'brigade-blocks-addons' ),
			'feedback_url'  => __( 'Feedback', 'brigade-blocks-addons' ),
			'changelog_url' => __( 'Changelog', 'brigade-blocks-addons' ),
		);
	}

	/** Closes what open() opened, with the footer. */
	public function close() {
		$id    = $this->identity;
		$links = self::footer_links();
		?>
				</div>
				<div class="btds-footer">
					<?php /* translators: 1: plugin name, 2: version, 3: author */ ?>
					<span><?php echo esc_html( sprintf( __( '%1$s %2$s by %3$s', 'brigade-blocks-addons' ), $id->get( 'name' ), $id->get( 'version' ), $id->get( 'author' ) ) ); ?></span>
					<ul>
						<?php foreach ( $links as $key => $label ) : ?>
							<?php if ( $id->get( $key ) ) : ?>
								<li><a href="<?php echo esc_url( $id->get( $key ) ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html( $label ); ?><span class="btds-sr"> <?php esc_html_e( '(opens in a new tab)', 'brigade-blocks-addons' ); ?></span></a></li>
							<?php endif; ?>
						<?php endforeach; ?>
					</ul>
				</div>
			</div>
		</div>
		<?php
		echo '</div>';
	}

	/**
	 * Page title with description and actions.
	 *
	 * @param array $args title, text, actions (callable), level (1 by default).
	 */
	public static function page_head( array $args ) {
		echo '<div class="btds-pagehead"><div class="btds-pagehead__text"><h1 class="btds-title">' . esc_html( $args['title'] ) . '</h1>';
		if ( ! empty( $args['text'] ) ) {
			echo '<p class="btds-lead">' . esc_html( $args['text'] ) . '</p>';
		}
		echo '</div>';
		if ( ! empty( $args['actions'] ) ) {
			echo '<div class="btds-pagehead__actions">';
			call_user_func( $args['actions'] );
			echo '</div>';
		}
		echo '</div>';
	}
}
