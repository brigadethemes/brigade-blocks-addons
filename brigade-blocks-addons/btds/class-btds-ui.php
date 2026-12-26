<?php
namespace WPBB\BTDS;

defined( 'ABSPATH' ) || exit;

/**
 * The component library. Every method prints escaped markup, so nothing needs escaping again.
 *
 * Text arguments are plain text. Where a component can hold other components, it takes a
 * callable that prints them. "attrs" adds attributes to the main element of any component.
 */
final class UI {

	/* ---------- Basics ---------- */

	/** Prints attributes. true prints the name alone; null and false print nothing. */
	public static function attrs( array $attrs ) {
		foreach ( $attrs as $name => $value ) {
			if ( null === $value || false === $value ) {
				continue;
			}
			$name = preg_replace( '/[^a-zA-Z0-9_:-]/', '', $name );
			if ( true === $value ) {
				echo ' ' . esc_attr( $name );
			} elseif ( in_array( $name, array( 'href', 'src', 'action' ), true ) ) {
				echo ' ' . esc_attr( $name ) . '="' . esc_url( $value ) . '"';
			} else {
				echo ' ' . esc_attr( $name ) . '="' . esc_attr( $value ) . '"';
			}
		}
	}

	private static function defaults( array $args, array $defaults ) {
		return array_merge( $defaults, array( 'attrs' => array() ), $args );
	}

	private static function slot( $content ) {
		if ( is_callable( $content ) && ! is_string( $content ) ) {
			call_user_func( $content );
		} else {
			echo esc_html( (string) $content );
		}
	}

	private static function uid( $prefix ) {
		static $n = 0;
		return $prefix . '-' . ( ++$n );
	}

	/* ---------- Buttons ---------- */

	/**
	 * @param array $args variant: primary, secondary (default), outline, ghost, danger, danger-outline, success, text;
	 *                    size: small, large; icon; href; type; busy; disabled; new_tab.
	 */
	public static function button( $label, array $args = array() ) {
		$a     = self::defaults(
			$args,
			array(
				'variant'  => 'secondary',
				'size'     => '',
				'icon'     => '',
				'href'     => '',
				'type'     => 'button',
				'busy'     => false,
				'disabled' => false,
				'new_tab'  => false,
				'class'    => '',
			)
		);
		$class = trim( 'btds-btn btds-btn--' . $a['variant'] . ( $a['size'] ? ' btds-btn--' . $a['size'] : '' ) . ( $a['busy'] ? ' is-busy' : '' ) . ' ' . $a['class'] );
		$tag   = $a['href'] ? 'a' : 'button';
		$base  = $a['href']
			? array(
				'class'  => $class,
				'href'   => $a['href'],
				'target' => $a['new_tab'] ? '_blank' : null,
				'rel'    => $a['new_tab'] ? 'noopener noreferrer' : null,
			)
			: array(
				'type'      => $a['type'],
				'class'     => $class,
				'disabled'  => (bool) $a['disabled'],
				'aria-busy' => $a['busy'] ? 'true' : null,
			);
		echo '<' . tag_escape( $tag );
		self::attrs( array_merge( $base, $a['attrs'] ) );
		echo '>';
		Icons::show( $a['icon'], 16 );
		echo esc_html( $label );
		if ( $a['new_tab'] ) {
			echo '<span class="btds-sr"> ' . esc_html__( '(opens in a new tab)', 'brigade-blocks-addons' ) . '</span>';
		}
		echo '</' . tag_escape( $tag ) . '>';
	}

	/** A button with only an icon. The label is read aloud and shown as a tooltip. */
	public static function icon_button( $icon, $label, array $args = array() ) {
		$a     = self::defaults(
			$args,
			array(
				'variant'  => 'ghost',
				'size'     => '',
				'href'     => '',
				'disabled' => false,
				'dot'      => false,
				'new_tab'  => false,
				'class'    => '',
			)
		);
		$class = trim( 'btds-btn btds-btn--' . $a['variant'] . ' btds-btn--icon' . ( $a['size'] ? ' btds-btn--' . $a['size'] : '' ) . ' ' . $a['class'] );
		$tag   = $a['href'] ? 'a' : 'button';
		$base  = $a['href'] ? array(
			'href'   => $a['href'],
			'target' => $a['new_tab'] ? '_blank' : null,
			'rel'    => $a['new_tab'] ? 'noopener noreferrer' : null,
		) : array(
			'type'     => 'button',
			'disabled' => (bool) $a['disabled'],
		);
		echo '<' . tag_escape( $tag );
		self::attrs(
			array_merge(
				$base,
				array(
					'class'         => $class,
					'aria-label'    => $label,
					'data-btds-tip' => $label,
				),
				$a['attrs']
			)
		);
		echo '>';
		Icons::show( $icon, 'small' === $a['size'] ? 16 : 20 );
		if ( $a['dot'] ) {
			echo '<span class="btds-btn__dot"></span>';
		}
		echo '</' . tag_escape( $tag ) . '>';
	}

	/* ---------- Small parts ---------- */

	/** @param string $type '', success, warning, danger, info, brand, pro. */
	public static function badge( $label, $type = '', array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'dot'  => false,
				'icon' => '',
			)
		);
		echo '<span';
		self::attrs( array_merge( array( 'class' => 'btds-badge' . ( $type ? ' btds-badge--' . $type : '' ) ), $a['attrs'] ) );
		echo '>';
		if ( $a['dot'] ) {
			echo '<span class="btds-dot' . ( 'live' === $a['dot'] ? ' btds-dot--live' : '' ) . '"></span>';
		}
		Icons::show( $a['icon'], 14 );
		echo esc_html( $label ) . '</span>';
	}

	/** @param string $type '', neutral, success, warning, danger, outline. @param string $size '', small, large. */
	public static function tile( $icon, $type = '', $size = '' ) {
		echo '<span class="' . esc_attr( 'btds-tile' . ( $type ? ' btds-tile--' . $type : '' ) . ( $size ? ' btds-tile--' . $size : '' ) ) . '" aria-hidden="true">';
		Icons::show( $icon, 'small' === $size ? 16 : 20 );
		echo '</span>';
	}

	public static function tip( $text ) {
		echo '<button type="button" class="btds-tip" aria-label="' . esc_attr__( 'More information', 'brigade-blocks-addons' ) . '" data-btds-tip="' . esc_attr( $text ) . '">';
		Icons::show( 'info', 16 );
		echo '</button>';
	}

	/* ---------- Messages ---------- */

	/** @param array $args title, dismiss (bool), actions (callable), id. */
	public static function alert( $type, $text, array $args = array() ) {
		$a     = self::defaults(
			$args,
			array(
				'title'   => '',
				'dismiss' => false,
				'actions' => null,
				'id'      => null,
			)
		);
		$icons = array(
			'success' => 'check',
			'warning' => 'warn',
			'error'   => 'warn',
			'info'    => 'info',
		);
		echo '<div';
		self::attrs(
			array_merge(
				array(
					'class' => 'btds-alert btds-alert--' . $type,
					'id'    => $a['id'],
					'role'  => 'error' === $type ? 'alert' : null,
				),
				$a['attrs']
			)
		);
		echo '>';
		Icons::show( isset( $icons[ $type ] ) ? $icons[ $type ] : 'info' );
		echo '<div class="btds-alert__text">';
		if ( $a['title'] ) {
			echo '<strong>' . esc_html( $a['title'] ) . '</strong> ';
		}
		self::slot( $text );
		if ( $a['actions'] ) {
			echo '<div class="btds-alert__actions">';
			call_user_func( $a['actions'] );
			echo '</div>';
		}
		echo '</div>';
		if ( $a['dismiss'] ) {
			self::icon_button(
				'close',
				__( 'Dismiss', 'brigade-blocks-addons' ),
				array(
					'size'  => 'small',
					'attrs' => array( 'data-btds-dismiss' => '' ),
				)
			);
		}
		echo '</div>';
	}

	/** Nothing here yet, no results, or something failed. @param array $args icon, text, type ('' or error), actions, small. */
	public static function empty_state( $title, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'icon'    => 'search',
				'text'    => '',
				'type'    => '',
				'actions' => null,
				'small'   => false,
			)
		);
		echo '<div';
		self::attrs(
			array_merge(
				array(
					'class' => 'btds-empty' . ( $a['small'] ? ' btds-empty--small' : '' ),
					'role'  => 'error' === $a['type'] ? 'alert' : null,
				),
				$a['attrs']
			)
		);
		echo '>';
		self::tile( $a['icon'], 'error' === $a['type'] ? 'danger' : 'neutral' );
		echo '<strong class="btds-card-title">' . esc_html( $title ) . '</strong>';
		if ( $a['text'] ) {
			echo '<p>' . esc_html( $a['text'] ) . '</p>';
		}
		if ( $a['actions'] ) {
			echo '<div class="btds-empty__actions">';
			call_user_func( $a['actions'] );
			echo '</div>';
		}
		echo '</div>';
	}

	/** Placeholder while content loads. @param string $kind text, card, table. */
	public static function skeleton( $kind = 'text', $lines = 3 ) {
		echo '<div class="btds-stack btds-stack--tight" aria-busy="true"><span class="btds-sr">' . esc_html__( 'Loading…', 'brigade-blocks-addons' ) . '</span>';
		if ( 'card' === $kind ) {
			echo '<span class="btds-skeleton btds-skeleton--block"></span>';
		}
		if ( 'text' !== $kind ) {
			echo '<span class="btds-skeleton btds-skeleton--title"></span>';
		}
		for ( $i = 0; $i < $lines; $i++ ) {
			echo '<span class="btds-skeleton" style="width:' . (int) ( 'table' === $kind ? 100 : array( 100, 92, 64 )[ $i % 3 ] ) . '%"></span>';
		}
		echo '</div>';
	}

	/* ---------- Cards ---------- */

	/** @param array $args title, text, actions (callable), flush, danger, level (3), class. */
	public static function card_open( array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'title'   => '',
				'text'    => '',
				'actions' => null,
				'flush'   => false,
				'danger'  => false,
				'level'   => 2,
				'class'   => '',
			)
		);
		echo '<section';
		self::attrs( array_merge( array( 'class' => trim( 'btds-card' . ( $a['flush'] ? ' btds-card--flush' : '' ) . ( $a['danger'] ? ' btds-card--danger' : '' ) . ' ' . $a['class'] ) ), $a['attrs'] ) );
		echo '>';
		if ( $a['title'] || $a['actions'] ) {
			$h = 'h' . (int) $a['level'];
			echo '<div class="btds-card__head"><div class="btds-card__heading"><' . tag_escape( $h ) . ' class="btds-card-title">' . esc_html( $a['title'] ) . '</' . tag_escape( $h ) . '>';
			if ( $a['text'] ) {
				echo '<p class="btds-help">' . esc_html( $a['text'] ) . '</p>';
			}
			echo '</div>';
			if ( $a['actions'] ) {
				call_user_func( $a['actions'] );
			}
			echo '</div>';
		}
	}

	public static function card_close() {
		echo '</section>';
	}

	/** @param array $args note, trend (text), good (bool), up (bool), icon, text (true for words instead of a number), badge (callable). */
	public static function stat( $label, $value, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'note'  => '',
				'trend' => '',
				'good'  => true,
				'up'    => true,
				'icon'  => '',
				'text'  => false,
				'badge' => null,
			)
		);
		echo '<div';
		self::attrs( array_merge( array( 'class' => 'btds-card btds-stat' ), $a['attrs'] ) );
		echo '><span class="btds-stat__label">' . esc_html( $label );
		Icons::show( $a['icon'], 16 );
		echo '</span><strong class="btds-stat__value' . ( $a['text'] ? ' btds-stat__value--text' : '' ) . '">' . esc_html( $value ) . '</strong>';
		if ( $a['trend'] ) {
			echo '<span class="btds-trend ' . ( $a['good'] ? 'is-good' : 'is-bad' ) . '">';
			Icons::show( $a['up'] ? 'arrow-up' : 'arrow-down', 14 );
			echo esc_html( $a['trend'] ) . '</span>';
		}
		if ( $a['note'] ) {
			echo '<span class="btds-stat__note">' . esc_html( $a['note'] ) . '</span>';
		}
		if ( $a['badge'] ) {
			call_user_func( $a['badge'] );
		}
		echo '</div>';
	}

	/**
	 * A feature, integration or method: icon, state, text and one action.
	 *
	 * @param array $args icon or mark (short text), on (bool, colors the icon), state (callable), text, foot (callable), level (heading level, 2).
	 */
	public static function feature( $title, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'icon'  => 'star',
				'mark'  => '',
				'on'    => true,
				'state' => null,
				'text'  => '',
				'foot'  => null,
				'class' => '',
				'level' => 2,
			)
		);
		$h = 'h' . (int) $a['level'];
		echo '<article';
		self::attrs( array_merge( array( 'class' => trim( 'btds-card btds-feature ' . $a['class'] ) ), $a['attrs'] ) );
		echo '><div class="btds-feature__top">';
		if ( $a['mark'] ) {
			echo '<span class="btds-tile btds-tile--outline" aria-hidden="true">' . esc_html( $a['mark'] ) . '</span>';
		} else {
			self::tile( $a['icon'], $a['on'] ? '' : 'neutral' );
		}
		if ( $a['state'] ) {
			call_user_func( $a['state'] );
		}
		echo '</div><' . tag_escape( $h ) . ' class="btds-card-title">' . esc_html( $title ) . '</' . tag_escape( $h ) . '>';
		if ( $a['text'] ) {
			echo '<p class="btds-help">' . esc_html( $a['text'] ) . '</p>';
		}
		if ( $a['foot'] ) {
			echo '<div class="btds-feature__foot">';
			call_user_func( $a['foot'] );
			echo '</div>';
		}
		echo '</article>';
	}

	/** A card that is one link. @param array $args icon, text. */
	public static function link_card( $title, $href, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'icon' => '',
				'text' => '',
			)
		);
		echo '<a';
		self::attrs(
			array_merge(
				array(
					'class' => 'btds-card',
					'href'  => $href,
				),
				$a['attrs']
			)
		);
		echo '>';
		if ( $a['icon'] ) {
			self::tile( $a['icon'] );
		}
		echo '<span class="btds-stack btds-stack--tight"><strong class="btds-card-title">' . esc_html( $title ) . '</strong>';
		if ( $a['text'] ) {
			echo '<span class="btds-help">' . esc_html( $a['text'] ) . '</span>';
		}
		echo '</span></a>';
	}

	/** @param array $args group, active (bool), badge, action (callable). */
	public static function template_card( $title, $image, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'group'  => '',
				'active' => false,
				'badge'  => '',
				'action' => null,
				'level'  => 2,
			)
		);
		$h = 'h' . (int) $a['level'];
		echo '<article';
		self::attrs( array_merge( array( 'class' => 'btds-card btds-template' . ( $a['active'] ? ' is-selected' : '' ) ), $a['attrs'] ) );
		echo '><div class="btds-template__image"><img src="' . esc_url( $image ) . '" alt="" loading="lazy" width="320" height="200" />';
		if ( $a['active'] ) {
			self::badge( __( 'Active', 'brigade-blocks-addons' ), 'success', array( 'icon' => 'check' ) );
		} elseif ( $a['badge'] ) {
			self::badge( $a['badge'], 'pro' );
		}
		echo '</div><div class="btds-template__body"><div class="btds-grow"><' . tag_escape( $h ) . ' class="btds-card-title">' . esc_html( $title ) . '</' . tag_escape( $h ) . '>';
		if ( $a['group'] ) {
			echo '<span class="btds-help">' . esc_html( $a['group'] ) . '</span>';
		}
		echo '</div>';
		if ( $a['action'] ) {
			call_user_func( $a['action'] );
		}
		echo '</div></article>';
	}

	/** Upgrade or announcement banner. @param array $args actions (callable). */
	public static function promo( $title, $text, array $args = array() ) {
		$a = self::defaults( $args, array( 'actions' => null ) );
		echo '<section';
		self::attrs( array_merge( array( 'class' => 'btds-promo' ), $a['attrs'] ) );
		echo '><div class="btds-promo__text"><h2 class="btds-card-title">' . esc_html( $title ) . '</h2><p class="btds-lead">' . esc_html( $text ) . '</p></div>';
		if ( $a['actions'] ) {
			echo '<div class="btds-row btds-row--wrap">';
			call_user_func( $a['actions'] );
			echo '</div>';
		}
		echo '</section>';
	}

	/* ---------- Form controls ---------- */

	/**
	 * A labeled field: label, control, help and messages, all connected for screen readers.
	 *
	 * @param array $args type, id, name, value, help, tip, required, disabled, readonly, state ('error' or 'success'),
	 *                    message, unit, choices, plus the arguments of control().
	 */
	public static function field( $label, array $args = array() ) {
		$a          = self::defaults(
			$args,
			array(
				'type'     => 'text',
				'id'       => '',
				'help'     => '',
				'tip'      => '',
				'required' => false,
				'state'    => '',
				'message'  => '',
			)
		);
		$id         = $a['id'] ? $a['id'] : self::uid( 'btds-field' );
		$group      = in_array( $a['type'], array( 'checkboxes', 'radio', 'chips', 'typography', 'image', 'multiselect' ), true );
		$tag        = $group ? 'fieldset' : 'div';
		$ids        = array_filter( array( $a['help'] ? $id . '-help' : '', $id . '-message' ) );
		$a['id']    = $id;
		$a['attrs'] = array_merge(
			array(
				'aria-describedby' => implode( ' ', $ids ),
				'aria-invalid'     => 'error' === $a['state'] ? 'true' : null,
			),
			$a['attrs']
		);
		echo '<' . tag_escape( $tag ) . ' class="btds-field' . ( $a['state'] ? ' is-' . esc_attr( $a['state'] ) : '' ) . '"' . ( $group ? ' aria-describedby="' . esc_attr( implode( ' ', $ids ) ) . '"' : '' ) . '>';
		if ( 'switch' !== $a['type'] && 'checkbox' !== $a['type'] ) {
			echo $group ? '<legend class="btds-label">' : '<div class="btds-label"><label for="' . esc_attr( $id ) . '">';
			echo esc_html( $label );
			if ( $a['required'] ) {
				echo ' <span class="btds-required" aria-hidden="true">*</span><span class="btds-sr"> ' . esc_html__( '(required)', 'brigade-blocks-addons' ) . '</span>';
			}
			echo $group ? '' : '</label>';
			if ( $a['tip'] ) {
				self::tip( $a['tip'] );
			}
			echo $group ? '</legend>' : '</div>';
		} else {
			$a['label'] = $label;
		}
		self::control( $a );
		if ( $a['help'] ) {
			echo '<p class="btds-help" id="' . esc_attr( $id ) . '-help">' . esc_html( $a['help'] ) . '</p>';
		}
		echo '<div id="' . esc_attr( $id ) . '-message" aria-live="polite">';
		foreach ( array(
			'error'   => 'warn',
			'success' => 'check',
		) as $state => $icon ) {
			echo '<p class="btds-message btds-message--' . esc_attr( $state ) . '">';
			Icons::show( $icon, 14 );
			echo '<span>' . esc_html( $state === $a['state'] ? $a['message'] : '' ) . '</span></p>';
		}
		echo '</div></' . tag_escape( $tag ) . '>';
	}

	/**
	 * Only the control.
	 *
	 * @param array $args type: text, email, url, password, search, number, date, textarea, select, multiselect, checkbox,
	 *                    checkboxes, radio, chips, switch, range, color, file, image, typography.
	 *                    Also name, value, choices (value => label), min, max, step, unit, placeholder, rows, code, full.
	 */
	public static function control( array $args ) {
		$a    = self::defaults(
			$args,
			array(
				'type'        => 'text',
				'id'          => '',
				'name'        => '',
				'value'       => '',
				'label'       => '',
				'choices'     => array(),
				'min'         => null,
				'max'         => null,
				'step'        => null,
				'unit'        => '',
				'placeholder' => null,
				'rows'        => 3,
				'code'        => false,
				'full'        => false,
				'required'    => false,
				'disabled'    => false,
				'readonly'    => false,
				'hide_label'  => false,
				'accept'      => null,
				'reveal'      => false,
			)
		);
		$id   = $a['id'] ? $a['id'] : self::uid( 'btds-control' );
		$base = array(
			'id'       => $id,
			'name'     => $a['name'] ? $a['name'] : null,
			'required' => (bool) $a['required'],
			'disabled' => (bool) $a['disabled'],
			'readonly' => (bool) $a['readonly'],
		);
		$cls  = 'btds-input' . ( $a['code'] ? ' btds-input--code' : '' ) . ( $a['full'] ? ' btds-input--full' : '' );

		switch ( $a['type'] ) {
			case 'textarea':
				echo '<textarea';
				self::attrs(
					array_merge(
						$base,
						array(
							'class'       => $cls,
							'rows'        => (int) $a['rows'],
							'placeholder' => $a['placeholder'],
						),
						$a['attrs']
					)
				);
				echo '>' . esc_textarea( $a['value'] ) . '</textarea>';
				return;

			case 'select':
				unset( $base['readonly'] );
				echo '<select';
				self::attrs( array_merge( $base, array( 'class' => $cls ), $a['attrs'] ) );
				echo '>';
				foreach ( $a['choices'] as $value => $label ) {
					echo '<option value="' . esc_attr( $value ) . '"' . selected( (string) $value, (string) $a['value'], false ) . '>' . esc_html( $label ) . '</option>';
				}
				echo '</select>';
				return;

			case 'multiselect':
				$list = $id . '-list';
				echo '<div class="btds-multi" data-placeholder="' . esc_attr( (string) $a['placeholder'] ) . '"><button type="button" class="btds-input btds-multi__button" id="' . esc_attr( $id ) . '" data-btds-menu aria-expanded="false" aria-controls="' . esc_attr( $list ) . '"' . disabled( $a['disabled'], true, false ) . '><span data-btds-multi-label></span>';
				Icons::show( 'chevron', 16 );
				echo '</button><div class="btds-popover btds-multi__list" id="' . esc_attr( $list ) . '" popover="manual">';
				foreach ( $a['choices'] as $value => $label ) {
					echo '<label class="btds-check"><input type="checkbox" name="' . esc_attr( $a['name'] ) . '[]" value="' . esc_attr( $value ) . '"' . checked( in_array( (string) $value, array_map( 'strval', (array) $a['value'] ), true ), true, false ) . ' /> ' . esc_html( $label ) . '</label>';
				}
				echo '</div></div>';
				return;

			case 'checkbox':
				echo '<label class="btds-check"><input';
				self::attrs(
					array_merge(
						array( 'type' => 'checkbox' ),
						$base,
						array(
							'value'   => 'yes',
							'checked' => (bool) $a['value'],
						),
						$a['attrs']
					)
				);
				echo ' /> ' . esc_html( $a['label'] ) . '</label>';
				return;

			case 'switch':
				echo '<label class="btds-switch"><input';
				self::attrs(
					array_merge(
						array(
							'type' => 'checkbox',
							'role' => 'switch',
						),
						$base,
						array(
							'value'   => 'yes',
							'checked' => (bool) $a['value'],
						),
						$a['attrs']
					)
				);
				echo ' /><span' . ( $a['hide_label'] ? ' class="btds-sr"' : '' ) . '>' . esc_html( $a['label'] ) . '</span></label>';
				return;

			case 'checkboxes':
			case 'radio':
			case 'chips':
				$radio = 'radio' === $a['type'];
				$chips = 'chips' === $a['type'];
				echo '<div class="' . ( $chips ? 'btds-chips' : 'btds-choices' ) . '">';
				foreach ( $a['choices'] as $value => $label ) {
					$on = $radio ? (string) $value === (string) $a['value'] : in_array( (string) $value, array_map( 'strval', (array) $a['value'] ), true );
					echo '<label class="' . ( $chips ? 'btds-chip' : 'btds-check' ) . '"><input type="' . ( $radio ? 'radio' : 'checkbox' ) . '" name="' . esc_attr( $a['name'] . ( $radio ? '' : '[]' ) ) . '" value="' . esc_attr( $value ) . '"' . checked( $on, true, false ) . disabled( $a['disabled'], true, false ) . ' />';
					if ( $chips ) {
						echo '<span class="btds-chip__mark">';
						Icons::show( 'check', 14 );
						echo '</span>';
					}
					echo ' ' . esc_html( $label ) . '</label>';
				}
				echo '</div>';
				return;

			case 'range':
				unset( $base['readonly'] );
				echo '<div class="btds-range"><input';
				self::attrs(
					array_merge(
						array( 'type' => 'range' ),
						$base,
						array(
							'value' => $a['value'],
							'min'   => $a['min'],
							'max'   => $a['max'],
							'step'  => $a['step'],
						),
						$a['attrs']
					)
				);
				echo ' /><output for="' . esc_attr( $id ) . '" data-unit="' . esc_attr( $a['unit'] ) . '">' . esc_html( $a['value'] . $a['unit'] ) . '</output></div>';
				return;

			case 'color':
				echo '<div class="btds-color"><input';
				self::attrs( array_merge( array( 'type' => 'color' ), $base, array( 'value' => $a['value'] ), $a['attrs'] ) );
				echo ' /><input type="text" class="btds-input btds-input--code" value="' . esc_attr( strtoupper( $a['value'] ) ) . '" maxlength="7" data-btds-hex aria-label="' . esc_attr__( 'Color code', 'brigade-blocks-addons' ) . '"' . disabled( $a['disabled'], true, false ) . ' /></div>';
				return;

			case 'file':
				unset( $base['readonly'] );
				echo '<div class="btds-drop">';
				Icons::show( 'upload' );
				echo '<span class="btds-drop__name">' . esc_html( $a['placeholder'] ? $a['placeholder'] : __( 'Choose a file or drop it here', 'brigade-blocks-addons' ) ) . '</span><input';
				self::attrs( array_merge( array( 'type' => 'file' ), $base, array( 'accept' => $a['accept'] ), $a['attrs'] ) );
				echo ' /></div>';
				return;

			case 'image':
				$url = is_array( $a['value'] ) ? $a['value']['url'] : $a['value'];
				$val = is_array( $a['value'] ) ? $a['value']['id'] : $a['value'];
				echo '<div class="btds-image"><div class="btds-image__frame">';
				if ( $url ) {
					echo '<img src="' . esc_url( $url ) . '" alt="" />';
				} else {
					Icons::show( 'image', 24 );
				}
				echo '</div><div class="btds-row btds-row--wrap"><input type="hidden" name="' . esc_attr( $a['name'] ) . '" value="' . esc_attr( $val ) . '" data-btds-image-value />';
				self::button(
					__( 'Choose image', 'brigade-blocks-addons' ),
					array(
						'disabled' => $a['disabled'],
						'attrs'    => array(
							'data-btds-image-choose' => true,
							'id'                     => $id,
						),
					)
				);
				self::button(
					__( 'Remove', 'brigade-blocks-addons' ),
					array(
						'variant' => 'ghost',
						'attrs'   => array(
							'data-btds-image-remove' => true,
							'hidden'                 => ! $url,
						),
					)
				);
				echo '</div></div>';
				return;

			case 'typography':
				$v = array_merge(
					array(
						'family'  => 'inherit',
						'weight'  => '600',
						'size'    => 24,
						'line'    => 1.3,
						'spacing' => 0,
					),
					(array) $a['value']
				);
				echo '<div class="btds-type">';
				$parts = array(
					'family'  => array(
						__( 'Font', 'brigade-blocks-addons' ),
						'fontFamily',
						$a['choices'] ? $a['choices'] : array(
							'inherit'                 => 'Urbanist',
							'system-ui, sans-serif'   => __( 'System', 'brigade-blocks-addons' ),
							'Georgia, serif'          => 'Georgia',
							'ui-monospace, monospace' => __( 'Monospace', 'brigade-blocks-addons' ),
						),
					),
					'weight'  => array(
						__( 'Weight', 'brigade-blocks-addons' ),
						'fontWeight',
						array(
							'400' => '400',
							'500' => '500',
							'600' => '600',
							'700' => '700',
						),
					),
					'size'    => array( __( 'Size (px)', 'brigade-blocks-addons' ), 'fontSize', array( 10, 96, 1 ) ),
					'line'    => array( __( 'Line height', 'brigade-blocks-addons' ), 'lineHeight', array( 0.8, 3, 0.05 ) ),
					'spacing' => array( __( 'Letter spacing (em)', 'brigade-blocks-addons' ), 'letterSpacing', array( -0.1, 0.5, 0.01 ) ),
				);
				foreach ( $parts as $key => $p ) {
					$number = isset( $p[2][0] ) && is_numeric( $p[2][0] ) && 3 === count( $p[2] );
					echo '<div class="btds-field"><label class="btds-label" for="' . esc_attr( $id . '-' . $key ) . '">' . esc_html( $p[0] ) . '</label>';
					self::control(
						array_merge(
							array(
								'type'  => $number ? 'number' : 'select',
								'id'    => $id . '-' . $key,
								'name'  => $a['name'] . '[' . $key . ']',
								'value' => $v[ $key ],
								'attrs' => array( 'data-btds-type' => $p[1] ),
							),
							$number ? array(
								'min'  => $p[2][0],
								'max'  => $p[2][1],
								'step' => $p[2][2],
							) : array( 'choices' => $p[2] )
						)
					);
					echo '</div>';
				}
				echo '<p class="btds-type__sample">' . esc_html( $a['placeholder'] ? $a['placeholder'] : __( 'Welcome back. Log in to continue.', 'brigade-blocks-addons' ) ) . '</p></div>';
				return;
		}

		// Text-like inputs.
		$number = 'number' === $a['type'];
		$group  = $a['unit'] || $a['reveal'];
		if ( $group ) {
			echo '<div class="btds-input-group' . ( $a['reveal'] ? ' btds-input-group--attached' : '' ) . '">';
		}
		if ( 'search' === $a['type'] ) {
			echo '<span class="btds-search">';
			Icons::show( 'search', 16 );
		}
		echo '<input';
		self::attrs(
			array_merge(
				array( 'type' => $a['type'] ),
				$base,
				array(
					'class'       => $cls . ( $number ? ' btds-input--number' : '' ),
					'value'       => $a['value'],
					'placeholder' => $a['placeholder'],
					'min'         => $a['min'],
					'max'         => $a['max'],
					'step'        => $a['step'],
				),
				$a['attrs']
			)
		);
		echo ' />';
		if ( 'search' === $a['type'] ) {
			echo '</span>';
		}
		if ( $a['unit'] ) {
			echo '<span>' . esc_html( $a['unit'] ) . '</span>';
		}
		if ( $a['reveal'] ) {
			self::button(
				__( 'Show', 'brigade-blocks-addons' ),
				array(
					'disabled' => $a['disabled'],
					'attrs'    => array(
						'data-btds-reveal' => true,
						'aria-pressed'     => 'false',
					),
				)
			);
		}
		if ( $group ) {
			echo '</div>';
		}
	}

	/** Search box with an icon. @param array $args value, placeholder, attrs for the input. */
	public static function search( $label, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'placeholder' => $label,
				'value'       => '',
				'name'        => null,
			)
		);
		echo '<label class="btds-search"><span class="btds-sr">' . esc_html( $label ) . '</span>';
		Icons::show( 'search', 16 );
		echo '<input';
		self::attrs(
			array_merge(
				array(
					'type'        => 'search',
					'class'       => 'btds-input',
					'name'        => $a['name'],
					'value'       => $a['value'],
					'placeholder' => $a['placeholder'],
				),
				$a['attrs']
			)
		);
		echo ' /></label>';
	}

	/** Read-only value with a copy button. */
	public static function copy_field( $value, $label ) {
		echo '<div class="btds-input-group btds-input-group--attached btds-input-group--wide"><input type="text" readonly class="btds-input btds-input--code" value="' . esc_attr( $value ) . '" aria-label="' . esc_attr( $label ) . '" />';
		self::button( __( 'Copy', 'brigade-blocks-addons' ), array( 'attrs' => array( 'data-btds-copy' => '' ) ) );
		echo '</div>';
	}

	/** One line of a settings form: label on the left, controls on the right. Close with form_row_close(). */
	public static function form_row_open( $label, $for = '' ) {
		echo '<div class="btds-form__row"' . ( $for ? '' : ' role="group" aria-label="' . esc_attr( $label ) . '"' ) . '><div class="btds-form__label">' . ( $for ? '<label for="' . esc_attr( $for ) . '">' . esc_html( $label ) . '</label>' : esc_html( $label ) ) . '</div><div class="btds-form__control">';
	}

	public static function form_row_close( $help = '' ) {
		if ( $help ) {
			echo '<p class="btds-help">' . esc_html( $help ) . '</p>';
		}
		echo '</div></div>';
	}

	/** A setting with its text on the left and a control on the right. @param array $args text, icon, icon_type, badge (callable), control (callable), stack, for. */
	public static function setting( $title, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'text'      => '',
				'icon'      => '',
				'icon_type' => '',
				'badge'     => null,
				'control'   => null,
				'stack'     => false,
				'for'       => '',
			)
		);
		echo '<div';
		self::attrs( array_merge( array( 'class' => 'btds-setting' . ( $a['stack'] ? ' btds-setting--stack' : '' ) ), $a['attrs'] ) );
		echo '>';
		if ( $a['icon'] ) {
			self::tile( $a['icon'], $a['icon_type'] );
		}
		echo '<div class="btds-setting__text"><div class="btds-row btds-row--wrap"><span class="btds-setting__title">' . ( $a['for'] ? '<label for="' . esc_attr( $a['for'] ) . '">' . esc_html( $title ) . '</label>' : esc_html( $title ) ) . '</span>';
		if ( $a['badge'] ) {
			call_user_func( $a['badge'] );
		}
		echo '</div>';
		if ( $a['text'] ) {
			echo '<p class="btds-help">' . esc_html( $a['text'] ) . '</p>';
		}
		echo '</div>';
		if ( $a['control'] ) {
			call_user_func( $a['control'] );
		}
		echo '</div>';
	}

	/** Save button that turns into a sticky bar while there are unsaved changes. Use in <form data-btds-guard>. */
	public static function save_bar( $label = '' ) {
		echo '<div class="btds-savebar">';
		self::button(
			$label ? $label : __( 'Save changes', 'brigade-blocks-addons' ),
			array(
				'variant' => 'primary',
				'type'    => 'submit',
			)
		);
		self::button(
			__( 'Discard', 'brigade-blocks-addons' ),
			array(
				'variant' => 'ghost',
				'type'    => 'reset',
				'class'   => 'btds-savebar__reset',
			)
		);
		echo '<span class="btds-savebar__note" role="status">';
		Icons::show( 'info', 16 );
		echo esc_html__( 'You have unsaved changes', 'brigade-blocks-addons' ) . '</span></div>';
	}

	/* ---------- Navigation inside a page ---------- */

	/** Tabs that are links to other screens. @param array $items array( label, url, active, attrs ). */
	public static function tabs( $label, array $items ) {
		echo '<nav class="btds-tabs" aria-label="' . esc_attr( $label ) . '">';
		foreach ( $items as $t ) {
			echo '<a';
			self::attrs(
				array_merge(
					array(
						'href'         => $t['url'],
						'class'        => 'btds-tab' . ( ! empty( $t['active'] ) ? ' is-active' : '' ),
						'aria-current' => ! empty( $t['active'] ) ? 'page' : null,
					),
					isset( $t['attrs'] ) ? $t['attrs'] : array()
				)
			);
			echo '>' . esc_html( $t['label'] ) . '</a>';
		}
		echo '</nav>';
	}

	/** Tabs that switch content on the same screen. @param array $panels label => callable. */
	public static function tab_panels( $label, array $panels ) {
		$id = self::uid( 'btds-tabs' );
		echo '<div class="btds-stack"><div class="btds-tabs" role="tablist" aria-label="' . esc_attr( $label ) . '">';
		$i = 0;
		foreach ( $panels as $name => $content ) {
			echo '<button type="button" class="btds-tab" role="tab" id="' . esc_attr( "$id-tab-$i" ) . '" aria-controls="' . esc_attr( "$id-panel-$i" ) . '" aria-selected="' . ( $i ? 'false' : 'true' ) . '" tabindex="' . ( $i ? '-1' : '0' ) . '">' . esc_html( $name ) . '</button>';
			++$i;
		}
		echo '</div>';
		$i = 0;
		foreach ( $panels as $content ) {
			echo '<div role="tabpanel" id="' . esc_attr( "$id-panel-$i" ) . '" aria-labelledby="' . esc_attr( "$id-tab-$i" ) . '" tabindex="0"' . ( $i ? ' hidden' : '' ) . '>';
			self::slot( $content );
			echo '</div>';
			++$i;
		}
		echo '</div>';
	}

	/** Small set of either-or choices. @param array $items array( label, active, url, attrs ). */
	public static function segmented( $label, array $items ) {
		echo '<div class="btds-segmented" role="group" aria-label="' . esc_attr( $label ) . '">';
		foreach ( $items as $t ) {
			$link = ! empty( $t['url'] );
			$on   = ! empty( $t['active'] );
			echo $link ? '<a' : '<button type="button"';
			self::attrs(
				array_merge(
					$link ? array(
						'href'         => $t['url'],
						'class'        => $on ? 'is-active' : null,
						'aria-current' => $on ? 'true' : null,
					) : array( 'aria-pressed' => $on ? 'true' : 'false' ),
					isset( $t['attrs'] ) ? $t['attrs'] : array()
				)
			);
			echo '>' . esc_html( $t['label'] ) . ( $link ? '</a>' : '</button>' );
		}
		echo '</div>';
	}

	/** @param array $items title => text or callable. */
	public static function accordion( array $items ) {
		echo '<div class="btds-accordion">';
		foreach ( $items as $title => $content ) {
			echo '<details><summary>' . esc_html( $title );
			Icons::show( 'chevron', 16 );
			echo '</summary><div class="btds-accordion__body">';
			self::slot( $content );
			echo '</div></details>';
		}
		echo '</div>';
	}

	/** Filter chips for a searchable list, inside an element with data-btds-filter. @param array $items value => label or array( label, count, field ). */
	public static function filter_chips( $label, array $items, $active = '' ) {
		echo '<div class="btds-chips" role="group" aria-label="' . esc_attr( $label ) . '">';
		foreach ( $items as $value => $item ) {
			$item = (array) $item;
			echo '<button type="button"';
			self::attrs(
				array(
					'class'                => 'btds-chip',
					'aria-pressed'         => (string) $value === (string) $active ? 'true' : 'false',
					'data-btds-chip'       => (string) $value,
					'data-btds-chip-field' => isset( $item[2] ) ? $item[2] : null,
				)
			);
			echo '>' . esc_html( $item[0] );
			if ( isset( $item[1] ) && null !== $item[1] ) {
				echo ' <span class="btds-chip__count">' . esc_html( number_format_i18n( $item[1] ) ) . '</span>';
			}
			echo '</button>';
		}
		echo '</div>';
	}

	/* ---------- Table ---------- */

	/**
	 * Table with optional search, filters, sorting, pages and bulk actions in the browser.
	 *
	 * @param array $args label; columns: key => array( label, sort (bool), align ('end') );
	 *                    rows: array( id, cells: key => text, callable or array( 'show' => text or callable, 'sort' => value ), data: key => value );
	 *                    search (label); filters: key => array( label, choices ); per_page; bulk: action => label;
	 *                    empty (title); cards (bool, stack rows on narrow screens).
	 */
	public static function table( array $args ) {
		$a = self::defaults(
			$args,
			array(
				'label'    => '',
				'columns'  => array(),
				'rows'     => array(),
				'search'   => '',
				'filters'  => array(),
				'per_page' => 0,
				'bulk'     => array(),
				'empty'    => __( 'Nothing matches', 'brigade-blocks-addons' ),
				'cards'    => true,
			)
		);
		echo '<div data-btds-table="' . (int) $a['per_page'] . '">';
		if ( $a['search'] || $a['filters'] ) {
			echo '<div class="btds-toolbar">';
			if ( $a['search'] ) {
				self::search( $a['search'], array( 'attrs' => array( 'data-btds-table-search' => true ) ) );
			}
			echo '<div class="btds-row btds-row--wrap">';
			foreach ( $a['filters'] as $key => $f ) {
				echo '<label><span class="btds-sr">' . esc_html( $f['label'] ) . '</span>';
				self::control(
					array(
						'type'    => 'select',
						'choices' => $f['choices'],
						'attrs'   => array( 'data-btds-table-filter' => $key ),
					)
				);
				echo '</label>';
			}
			echo '</div></div>';
		}
		if ( $a['bulk'] ) {
			echo '<div class="btds-bulkbar" hidden><span data-btds-bulk-count role="status"></span>';
			foreach ( $a['bulk'] as $action => $label ) {
				self::button(
					$label,
					array(
						'size'  => 'small',
						'attrs' => array( 'data-btds-bulk' => $action ),
					)
				);
			}
			echo '</div>';
		}
		echo '<div class="btds-table-wrap"><table class="btds-table' . ( $a['cards'] ? ' btds-table--cards' : '' ) . '" aria-label="' . esc_attr( $a['label'] ) . '"><thead><tr>';
		if ( $a['bulk'] ) {
			echo '<th scope="col"><label class="btds-check"><input type="checkbox" data-btds-select-all /><span class="btds-sr">' . esc_html__( 'Select all rows', 'brigade-blocks-addons' ) . '</span></label></th>';
		}
		foreach ( $a['columns'] as $c ) {
			$c = array_merge(
				array(
					'label'      => '',
					'sort'       => false,
					'align'      => '',
					'hide_label' => false,
				),
				$c
			);
			echo '<th scope="col"' . ( $c['sort'] ? ' aria-sort="none"' : '' ) . ( $c['align'] ? ' class="btds-end"' : '' ) . '>';
			if ( $c['sort'] ) {
				echo '<button type="button" class="btds-table__sort">' . esc_html( $c['label'] ) . '</button>';
			} else {
				echo '<span' . ( $c['hide_label'] ? ' class="btds-sr"' : '' ) . '>' . esc_html( $c['label'] ) . '</span>';
			}
			echo '</th>';
		}
		echo '</tr></thead><tbody>';
		foreach ( $a['rows'] as $row ) {
			echo '<tr';
			foreach ( isset( $row['data'] ) ? $row['data'] : array() as $k => $v ) {
				self::attrs( array( 'data-' . $k => $v ) );
			}
			echo '>';
			if ( $a['bulk'] ) {
				/* translators: %s: row name */
				echo '<td><label class="btds-check"><input type="checkbox" value="' . esc_attr( $row['id'] ) . '" data-btds-select /><span class="btds-sr">' . esc_html( sprintf( __( 'Select %s', 'brigade-blocks-addons' ), isset( $row['name'] ) ? $row['name'] : $row['id'] ) ) . '</span></label></td>';
			}
			foreach ( $a['columns'] as $key => $c ) {
				$cell = isset( $row['cells'][ $key ] ) ? $row['cells'][ $key ] : '';
				$sort = null;
				if ( is_array( $cell ) && array_key_exists( 'show', $cell ) ) {
					$sort = isset( $cell['sort'] ) ? $cell['sort'] : null;
					$cell = $cell['show'];
				}
				echo '<td';
				self::attrs(
					array(
						'data-label' => empty( $c['hide_label'] ) ? $c['label'] : null,
						'data-sort'  => $sort,
						'class'      => ! empty( $c['align'] ) ? 'btds-end btds-num' : null,
					)
				);
				echo '>';
				self::slot( $cell );
				echo '</td>';
			}
			echo '</tr>';
		}
		echo '</tbody></table></div><div data-btds-table-empty hidden>';
		self::empty_state(
			$a['empty'],
			array(
				'text'  => __( 'Clear the search or pick another filter.', 'brigade-blocks-addons' ),
				'small' => true,
			)
		);
		echo '</div>';
		if ( $a['per_page'] ) {
			echo '<div class="btds-card__foot"><span class="btds-help btds-num" data-btds-table-count role="status"></span><nav class="btds-pager" data-btds-table-pager aria-label="' . esc_attr__( 'Pages', 'brigade-blocks-addons' ) . '"></nav></div>';
		}
		echo '</div>';
	}

	/* ---------- Lists ---------- */

	/** What happened, newest first. @param array $items array( icon, type, title, text, time, datetime ). */
	public static function timeline( array $items ) {
		echo '<ol class="btds-timeline">';
		foreach ( $items as $i ) {
			$i = array_merge(
				array(
					'icon'     => 'info',
					'type'     => 'neutral',
					'text'     => '',
					'time'     => '',
					'datetime' => '',
				),
				$i
			);
			echo '<li class="btds-timeline__item">';
			self::tile( $i['icon'], $i['type'], 'small' );
			echo '<div class="btds-timeline__body"><span class="btds-strong">' . esc_html( $i['title'] ) . '</span>';
			if ( $i['text'] ) {
				echo '<p class="btds-help">' . esc_html( $i['text'] ) . '</p>';
			}
			echo '</div>';
			if ( $i['time'] ) {
				echo '<time' . ( $i['datetime'] ? ' datetime="' . esc_attr( $i['datetime'] ) . '"' : '' ) . '>' . esc_html( $i['time'] ) . '</time>';
			}
			echo '</li>';
		}
		echo '</ol>';
	}

	/** Getting-started steps. @param array $items array( title, done, url, action, attrs ). */
	public static function checklist( array $items ) {
		echo '<ul class="btds-checklist">';
		foreach ( $items as $i ) {
			$done = ! empty( $i['done'] );
			echo '<li class="btds-checklist__item' . ( $done ? ' is-done' : '' ) . '"><span class="btds-checklist__mark" aria-hidden="true">';
			Icons::show( 'check', 14 );
			echo '</span><span class="btds-checklist__text"><span class="btds-sr">' . ( $done ? esc_html__( 'Done:', 'brigade-blocks-addons' ) : esc_html__( 'To do:', 'brigade-blocks-addons' ) ) . ' </span>' . esc_html( $i['title'] ) . '</span>';
			if ( ! $done && ! empty( $i['url'] ) ) {
				self::button(
					! empty( $i['action'] ) ? $i['action'] : __( 'Set up', 'brigade-blocks-addons' ),
					array(
						'href'  => $i['url'],
						'size'  => 'small',
						'attrs' => isset( $i['attrs'] ) ? $i['attrs'] : array(),
					)
				);
			}
			echo '</li>';
		}
		echo '</ul>';
	}

	public static function progress( $label, $value, $max = 100, $type = '' ) {
		$percent = $max ? max( 0, min( 100, $value / $max * 100 ) ) : 0;
		echo '<div class="btds-progress' . ( $type ? ' btds-progress--' . esc_attr( $type ) : '' ) . '" role="progressbar" aria-label="' . esc_attr( $label ) . '" aria-valuemin="0" aria-valuemax="' . esc_attr( $max ) . '" aria-valuenow="' . esc_attr( $value ) . '"><span style="width:' . esc_attr( round( $percent, 1 ) ) . '%"></span></div>';
	}

	public static function ring( $label, $value, $max = 100, $show = null ) {
		$length = 282.7; // Circumference of r=45.
		$part   = $max ? max( 0, min( 1, $value / $max ) ) : 0;
		echo '<div class="btds-ring" role="img" aria-label="' . esc_attr( $label . ': ' . $value . ' / ' . $max ) . '"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"></circle>' . ( $part ? '<circle cx="50" cy="50" r="45" stroke-dasharray="' . esc_attr( round( $length * $part, 1 ) . ' ' . $length ) . '"></circle>' : '' ) . '</svg><strong>' . esc_html( null === $show ? $value : $show ) . '</strong></div>';
	}

	/* ---------- Overlays ---------- */

	/** @param array $items array( label, icon, url, danger, disabled, attrs ) or '-' for a line. @param array $args the button's arguments, icon_only, end. */
	public static function menu( $label, array $items, array $args = array() ) {
		$id    = self::uid( 'btds-menu' );
		$attrs = array(
			'data-btds-menu' => true,
			'data-btds-end'  => ! empty( $args['end'] ),
			'aria-haspopup'  => 'menu',
			'aria-expanded'  => 'false',
			'aria-controls'  => $id,
		);
		if ( ! empty( $args['icon_only'] ) ) {
			self::icon_button(
				$args['icon_only'],
				$label,
				array(
					'size'  => 'small',
					'attrs' => $attrs,
				)
			);
		} else {
			self::button( $label, array_merge( $args, array( 'attrs' => $attrs ) ) );
		}
		echo '<div class="btds-menu" id="' . esc_attr( $id ) . '" role="menu" popover="manual" aria-label="' . esc_attr( $label ) . '">';
		foreach ( $items as $i ) {
			if ( '-' === $i ) {
				echo '<div class="btds-menu__line" role="separator"></div>';
				continue;
			}
			$i   = array_merge(
				array(
					'icon'     => '',
					'url'      => '',
					'danger'   => false,
					'disabled' => false,
					'attrs'    => array(),
				),
				$i
			);
			$tag = $i['url'] ? 'a' : 'button';
			echo '<' . tag_escape( $tag );
			self::attrs(
				array_merge(
					array(
						'class'    => 'btds-menu__item' . ( $i['danger'] ? ' btds-menu__item--danger' : '' ),
						'role'     => 'menuitem',
						'tabindex' => '-1',
						'href'     => $i['url'] ? $i['url'] : null,
						'type'     => $i['url'] ? null : 'button',
						'disabled' => ! $i['url'] && $i['disabled'],
					),
					$i['attrs']
				)
			);
			echo '>';
			Icons::show( $i['icon'], 16 );
			echo esc_html( $i['label'] ) . '</' . tag_escape( $tag ) . '>';
		}
		echo '</div>';
	}

	/** Button that opens a small panel with any content. */
	public static function popover( $label, callable $content, array $args = array() ) {
		$id = self::uid( 'btds-popover' );
		self::button(
			$label,
			array_merge(
				$args,
				array(
					'attrs' => array(
						'data-btds-menu' => true,
						'aria-expanded'  => 'false',
						'aria-controls'  => $id,
					),
				)
			)
		);
		echo '<div class="btds-popover" id="' . esc_attr( $id ) . '" popover="manual">';
		call_user_func( $content );
		echo '</div>';
	}

	/** Dialog, or slide-over panel with 'panel' => true. Open it with data-btds-open="#id". @param array $args text, wide, panel, foot (callable). */
	public static function dialog( $id, $title, callable $content, array $args = array() ) {
		$a = self::defaults(
			$args,
			array(
				'text'  => '',
				'wide'  => false,
				'panel' => false,
				'foot'  => null,
			)
		);
		echo '<dialog';
		self::attrs(
			array_merge(
				array(
					'class'           => 'btds-dialog' . ( $a['wide'] ? ' btds-dialog--wide' : '' ) . ( $a['panel'] ? ' btds-panel' : '' ),
					'id'              => $id,
					'aria-labelledby' => $id . '-title',
				),
				$a['attrs']
			)
		);
		echo '><div class="btds-dialog__head"><div class="btds-stack btds-stack--tight"><h2 class="btds-section-title" id="' . esc_attr( $id ) . '-title">' . esc_html( $title ) . '</h2>';
		if ( $a['text'] ) {
			echo '<p class="btds-help">' . esc_html( $a['text'] ) . '</p>';
		}
		echo '</div>';
		self::icon_button( 'close', __( 'Close', 'brigade-blocks-addons' ), array( 'attrs' => array( 'data-btds-close' => true ) ) );
		echo '</div><div class="btds-dialog__body">';
		call_user_func( $content );
		echo '</div>';
		if ( $a['foot'] ) {
			echo '<div class="btds-dialog__foot">';
			call_user_func( $a['foot'] );
			echo '</div>';
		}
		echo '</dialog>';
	}

	/* ---------- Charts ---------- */

	/** A round number at or above the largest value, for the top of the scale. */
	public static function scale_top( $max ) {
		if ( $max <= 4 ) {
			return 4;
		}
		$unit = pow( 10, floor( log10( $max ) ) );
		foreach ( $unit < 10 ? array( 4, 6, 8, 10 ) : array( 1, 2, 3, 4, 5, 6, 8, 10 ) as $step ) { // Half of the top is a whole number too.
			if ( $step * $unit >= $max ) {
				return $step * $unit;
			}
		}
		return $max;
	}

	/** @param array $items label => key class: '', '1light', '2' … '5'. */
	public static function legend( array $items ) {
		echo '<div class="btds-legend">';
		foreach ( $items as $label => $key ) {
			echo '<span><i class="btds-key' . ( $key ? ' btds-key--' . esc_attr( $key ) : '' ) . '"></i>' . esc_html( $label ) . '</span>';
		}
		echo '</div>';
	}

	/**
	 * Column chart with one or two stacked series.
	 *
	 * @param array $args label (summary for screen readers), series: array of names (1 or 2), points: array( label, values, attrs ),
	 *                    ticks: how many labels to show under the chart (0 = every one).
	 */
	public static function bars( array $args ) {
		$a   = self::defaults(
			$args,
			array(
				'label'  => '',
				'series' => array(),
				'points' => array(),
				'ticks'  => 0,
			)
		);
		$max = 1;
		foreach ( $a['points'] as $p ) {
			$max = max( $max, array_sum( $p['values'] ) );
		}
		$top = self::scale_top( $max );
		$n   = count( $a['points'] );
		echo '<div class="btds-chart"><div class="btds-chart__plot"><div class="btds-chart__scale" aria-hidden="true"><span>' . esc_html( number_format_i18n( $top ) ) . '</span><span>' . esc_html( number_format_i18n( $top / 2 ) ) . '</span><span>0</span></div><div class="btds-chart__bars" role="img" aria-label="' . esc_attr( $a['label'] ) . '">';
		foreach ( $a['points'] as $p ) {
			$tip = $p['label'];
			foreach ( $p['values'] as $i => $v ) {
				$tip .= "\n" . number_format_i18n( $v ) . ' ' . $a['series'][ $i ];
			}
			echo '<div';
			self::attrs(
				array_merge(
					array(
						'class'         => 'btds-chart__col',
						'data-btds-tip' => $tip,
					),
					isset( $p['attrs'] ) ? $p['attrs'] : array()
				)
			);
			echo '>';
			foreach ( $p['values'] as $i => $v ) {
				if ( $v ) {
					echo '<span class="btds-chart__seg' . ( $i ? ' btds-chart__seg--2' : '' ) . '" style="height:' . esc_attr( round( $v / $top * 100, 2 ) ) . '%"></span>';
				}
			}
			echo '</div>';
		}
		echo '</div><div class="btds-chart__axis' . ( $a['ticks'] ? '' : ' btds-chart__axis--each' ) . '" aria-hidden="true">';
		$show = $a['ticks'] ? array_map(
			function ( $i ) use ( $n, $a ) {
				return (int) round( $i * ( $n - 1 ) / ( $a['ticks'] - 1 ) );
			},
			range( 0, $a['ticks'] - 1 )
		) : range( 0, max( 0, $n - 1 ) );
		foreach ( $show as $i ) {
			echo '<span>' . esc_html( isset( $a['points'][ $i ]['tick'] ) ? $a['points'][ $i ]['tick'] : $a['points'][ $i ]['label'] ) . '</span>';
		}
		echo '</div></div></div>';
	}

	/** Line chart, up to three series on one scale. @param array $args label, series: name => values, labels: one per point, ticks. */
	public static function lines( array $args ) {
		$a   = self::defaults(
			$args,
			array(
				'label'  => '',
				'series' => array(),
				'labels' => array(),
				'ticks'  => 5,
			)
		);
		$n   = count( $a['labels'] );
		$top = self::scale_top( max( array_map( 'max', $a['series'] ) ) );
		echo '<div class="btds-chart"><div class="btds-chart__plot"><div class="btds-chart__scale" aria-hidden="true"><span>' . esc_html( number_format_i18n( $top ) ) . '</span><span>' . esc_html( number_format_i18n( $top / 2 ) ) . '</span><span>0</span></div><div class="btds-chart__area"><svg class="btds-chart__line" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="' . esc_attr( $a['label'] ) . '"><line x1="0" x2="100" y1="0" y2="0"></line><line x1="0" x2="100" y1="50" y2="50"></line><line x1="0" x2="100" y1="100" y2="100"></line>';
		$s = 0;
		foreach ( $a['series'] as $values ) {
			++$s;
			$d = '';
			foreach ( array_values( $values ) as $i => $v ) {
				// The points sit in the middle of their hover area.
				$d .= ( $i ? 'L' : 'M' ) . round( ( $i + 0.5 ) / $n * 100, 2 ) . ' ' . round( 100 - $v / $top * 100, 2 );
			}
			if ( 1 === $s && 1 === count( $a['series'] ) ) {
				echo '<path class="btds-area" d="' . esc_attr( $d . 'L' . round( ( $n - 0.5 ) / $n * 100, 2 ) . ' 100L' . round( 50 / $n, 2 ) . ' 100Z' ) . '"></path>';
			}
			echo '<path class="btds-series-' . (int) $s . '" d="' . esc_attr( $d ) . '"></path>';
		}
		echo '</svg><div class="btds-chart__hits">';
		for ( $i = 0; $i < $n; $i++ ) {
			$tip = $a['labels'][ $i ];
			foreach ( $a['series'] as $name => $values ) {
				$tip .= "\n" . number_format_i18n( array_values( $values )[ $i ] ) . ' ' . $name;
			}
			echo '<span data-btds-tip="' . esc_attr( $tip ) . '"></span>';
		}
		echo '</div></div><div class="btds-chart__axis" aria-hidden="true">';
		for ( $t = 0; $t < $a['ticks']; $t++ ) {
			echo '<span>' . esc_html( $a['labels'][ (int) round( $t * ( $n - 1 ) / ( $a['ticks'] - 1 ) ) ] ) . '</span>';
		}
		echo '</div></div></div>';
	}

	/** Parts of a whole as one bar with a list. @param array $items label => number, at most five. */
	public static function share( $label, array $items ) {
		$total = array_sum( $items );
		$keys  = array( '', '2', '3', '4', '5' );
		echo '<div class="btds-stack"><div class="btds-share" role="img" aria-label="' . esc_attr( $label ) . '">';
		$i = 0;
		foreach ( $items as $name => $n ) {
			if ( $n ) {
				echo '<span class="btds-key' . ( $keys[ $i ] ? ' btds-key--' . esc_attr( $keys[ $i ] ) : '' ) . '" style="flex:' . (int) $n . '" data-btds-tip="' . esc_attr( $name . "\n" . number_format_i18n( $n ) ) . '"></span>';
			}
			++$i;
		}
		if ( ! $total ) {
			echo '<span class="btds-share__none"></span>';
		}
		echo '</div><ul class="btds-list">';
		$i = 0;
		foreach ( $items as $name => $n ) {
			echo '<li class="btds-list__item"><i class="btds-key' . ( $keys[ $i ] ? ' btds-key--' . esc_attr( $keys[ $i ] ) : '' ) . '"></i><span class="btds-grow">' . esc_html( $name ) . '</span><strong class="btds-num">' . esc_html( $total ? number_format_i18n( round( $n / $total * 100 ) ) . '%' : '–' ) . '</strong></li>';
			++$i;
		}
		echo '</ul></div>';
	}

	/** Ranked list with a bar behind each number. @param array $items label => number. */
	public static function ranking( array $items ) {
		$top = $items ? max( $items ) : 1;
		echo '<div class="btds-stack">';
		foreach ( $items as $label => $n ) {
			echo '<div class="btds-meter"><div class="btds-row btds-row--between"><span>' . esc_html( $label ) . '</span><strong class="btds-num">' . esc_html( number_format_i18n( $n ) ) . '</strong></div>';
			self::progress( $label, $n, $top );
			echo '</div>';
		}
		echo '</div>';
	}

	/** @param array $args columns: labels; rows: label => values; tip: callable( row label, column index, value ). */
	public static function heatmap( array $args ) {
		$max = 1;
		foreach ( $args['rows'] as $row ) {
			$max = max( $max, max( $row ) );
		}
		echo '<div class="btds-table-wrap"><table class="btds-heat"><thead><tr><td></td>';
		foreach ( $args['columns'] as $c ) {
			echo '<th scope="col">' . esc_html( $c ) . '</th>';
		}
		echo '</tr></thead><tbody>';
		foreach ( $args['rows'] as $label => $row ) {
			echo '<tr><th scope="row">' . esc_html( $label ) . '</th>';
			foreach ( array_values( $row ) as $i => $v ) {
				echo '<td><span style="--btds-heat:' . (int) ( $v ? max( 12, round( $v / $max * 100 ) ) : 0 ) . '%" data-btds-tip="' . esc_attr( call_user_func( $args['tip'], $label, $i, $v ) ) . '"><span class="btds-sr">' . esc_html( number_format_i18n( $v ) ) . '</span></span></td>';
			}
			echo '</tr>';
		}
		echo '</tbody></table></div>';
	}

	public static function heat_key() {
		echo '<span class="btds-heat-key" aria-hidden="true">' . esc_html__( 'Fewer', 'brigade-blocks-addons' ) . '<i></i><i style="--btds-heat:35%"></i><i style="--btds-heat:70%"></i><i style="--btds-heat:100%"></i>' . esc_html__( 'More', 'brigade-blocks-addons' ) . '</span>';
	}
}
