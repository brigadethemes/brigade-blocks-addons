/**
 * Social networks — the same JSON \WPBB\Social reads — with a preview that mirrors
 * Social::render_list() and the inspector list editor. Used by Social Icons and
 * Team Member.
 */
import { __, sprintf } from '@wordpress/i18n';
import { SelectControl, TextControl } from '@wordpress/components';
import SERVICES from '../../assets/icons/social.json';
import Repeater from './repeater';

export { SERVICES };

export const SOCIAL_STYLES = [
	{ value: 'brand', label: __( 'Brand', 'brigade-blocks-addons' ) },
	{ value: 'dark', label: __( 'Dark', 'brigade-blocks-addons' ) },
	{ value: 'tint', label: __( 'Tint', 'brigade-blocks-addons' ) },
	{ value: 'outline', label: __( 'Outline', 'brigade-blocks-addons' ) },
	{ value: 'plain', label: __( 'Plain', 'brigade-blocks-addons' ) },
];

export const SOCIAL_SHAPES = [
	{ value: 'circle', label: __( 'Circle', 'brigade-blocks-addons' ) },
	{ value: 'rounded', label: __( 'Rounded', 'brigade-blocks-addons' ) },
	{ value: 'square', label: __( 'Square', 'brigade-blocks-addons' ) },
];

/**
 * One network icon. Markup comes from the bundled, trusted JSON only.
 *
 * @param {Object} props
 * @param {string} props.service Network slug.
 * @param {number} [props.size]  Pixel size.
 */
export function SocialIcon( { service, size = 20 } ) {
	const icon = SERVICES[ service ];
	if ( ! icon ) {
		return null;
	}
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox={ icon.viewBox }
			width={ size }
			height={ size }
			fill="currentColor"
			className="wpbb-social__svg"
			aria-hidden="true"
			focusable="false"
			dangerouslySetInnerHTML={ { __html: icon.body } }
		/>
	);
}

/**
 * Editor preview of the icon list (links are inert in the editor).
 *
 * @param {Object}   props
 * @param {Object[]} props.items       { service, url, label }.
 * @param {string}   props.style       brand | dark | tint | outline | plain.
 * @param {string}   props.shape       circle | rounded | square.
 * @param {number}   props.size        Icon size.
 * @param {boolean}  props.labels      Show names.
 * @param {string}   [props.className] Extra class.
 * @param {Object}   [props.cssVars]   Extra inline custom properties.
 * @param {boolean}  [props.showEmpty] Also show networks without a link (dimmed).
 */
export function SocialList( {
	items,
	style,
	shape,
	size,
	labels,
	className = '',
	cssVars = {},
	showEmpty = false,
} ) {
	const shown = ( items || [] ).filter(
		( item ) => SERVICES[ item.service ] && ( item.url || showEmpty )
	);
	if ( ! shown.length ) {
		return null;
	}
	return (
		<ul
			className={ [
				'wpbb-social',
				`is-style-${ style }`,
				`is-shape-${ shape }`,
				labels ? 'has-labels' : '',
				className,
			]
				.filter( Boolean )
				.join( ' ' ) }
			style={ { '--wpbb-social-size': `${ size }px`, ...cssVars } }
		>
			{ shown.map( ( item, i ) => {
				const service = SERVICES[ item.service ];
				const name = item.label || service.label;
				return (
					<li
						key={ i }
						className={ `wpbb-social__item is-service-${
							item.service
						}${ item.url ? '' : ' is-empty' }` }
					>
						<span
							className="wpbb-social__link"
							style={ {
								'--wpbb-social-brand': service.color,
								'--wpbb-social-on-brand': service.text,
							} }
						>
							<span className="wpbb-social__icon">
								<SocialIcon
									service={ item.service }
									size={ size }
								/>
							</span>
							{ labels ? (
								<span className="wpbb-social__label">
									{ name }
								</span>
							) : (
								<span className="wpbb-sr-only">{ name }</span>
							) }
						</span>
					</li>
				);
			} ) }
		</ul>
	);
}

const SERVICE_OPTIONS = Object.entries( SERVICES ).map(
	( [ value, service ] ) => ( { value, label: service.label } )
);

/**
 * Inspector list of networks: network, address, optional name.
 *
 * @param {Object}   props
 * @param {Object[]} props.items    Items.
 * @param {Function} props.onChange Receives the new items.
 */
export function SocialItemsControl( { items, onChange } ) {
	return (
		<Repeater
			items={ items }
			onChange={ onChange }
			max={ 30 }
			newItem={ () => ( { service: 'facebook', url: '', label: '' } ) }
			itemLabel={ ( item, i ) =>
				SERVICES[ item.service ]?.label ||
				sprintf(
					/* translators: %d: item number */
					__( 'Link %d', 'brigade-blocks-addons' ),
					i + 1
				)
			}
			addLabel={ __( 'Add network', 'brigade-blocks-addons' ) }
			renderItem={ ( item, update ) => (
				<>
					<SelectControl
						label={ __( 'Network', 'brigade-blocks-addons' ) }
						value={ item.service }
						options={ SERVICE_OPTIONS }
						onChange={ ( service ) => update( { service } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={
							item.service === 'mail'
								? __( 'Email address', 'brigade-blocks-addons' )
								: __( 'Profile link', 'brigade-blocks-addons' )
						}
						type={ item.service === 'mail' ? 'email' : 'url' }
						value={ item.url }
						placeholder={
							item.service === 'mail'
								? 'hello@example.com'
								: 'https://'
						}
						onChange={ ( url ) => update( { url } ) }
						help={
							item.url
								? undefined
								: __(
										'Networks without a link are not shown.',
										'brigade-blocks-addons'
								  )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={ __(
							'Name (optional)',
							'brigade-blocks-addons'
						) }
						value={ item.label }
						placeholder={ SERVICES[ item.service ]?.label }
						onChange={ ( label ) => update( { label } ) }
						help={ __(
							'Read by screen readers, and shown when names are on.',
							'brigade-blocks-addons'
						) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</>
			) }
		/>
	);
}
