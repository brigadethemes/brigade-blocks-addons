/**
 * Inspector controls for the shared Dinox icon badge (style, shape, sizes).
 */
import { __ } from '@wordpress/i18n';
import { SelectControl, RangeControl } from '@wordpress/components';
import Segmented from './segmented';
import { Icon } from './icons';

export const BADGE_STYLES = [
	{
		label: __( 'Warm tint (brand)', 'brigade-blocks-addons' ),
		value: 'warm',
	},
	{ label: __( 'Cool tint (mint)', 'brigade-blocks-addons' ), value: 'cool' },
	{ label: __( 'Solid brand', 'brigade-blocks-addons' ), value: 'brand' },
	{ label: __( 'Solid dark', 'brigade-blocks-addons' ), value: 'dark' },
	{ label: __( 'Outline', 'brigade-blocks-addons' ), value: 'outline' },
	{ label: __( 'Plain icon', 'brigade-blocks-addons' ), value: 'plain' },
];

/**
 * @param {Object}   props
 * @param {Object}   props.attributes    Needs iconStyle, iconShape, iconSize, badgeSize.
 * @param {Function} props.setAttributes Setter.
 */
export default function BadgeControls( { attributes, setAttributes } ) {
	const { iconStyle, iconShape, iconSize, badgeSize } = attributes;
	return (
		<>
			<SelectControl
				label={ __( 'Icon style', 'brigade-blocks-addons' ) }
				value={ iconStyle }
				options={ BADGE_STYLES }
				onChange={ ( value ) => setAttributes( { iconStyle: value } ) }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			{ iconStyle !== 'plain' && (
				<>
					<Segmented
						label={ __( 'Shape', 'brigade-blocks-addons' ) }
						value={ iconShape }
						options={ [
							{
								value: 'circle',
								label: __( 'Circle', 'brigade-blocks-addons' ),
							},
							{
								value: 'square',
								label: __( 'Rounded', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { iconShape: value } )
						}
					/>
					<RangeControl
						label={ __(
							'Badge size (px)',
							'brigade-blocks-addons'
						) }
						value={ badgeSize }
						min={ 32 }
						max={ 160 }
						onChange={ ( value ) =>
							setAttributes( { badgeSize: value || 56 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</>
			) }
			<RangeControl
				label={ __( 'Icon size (px)', 'brigade-blocks-addons' ) }
				value={ iconSize }
				min={ 12 }
				max={ 96 }
				onChange={ ( value ) =>
					setAttributes( { iconSize: value || 24 } )
				}
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
		</>
	);
}

/**
 * Editor preview of a badge — mirrors wpbb_badge() in PHP.
 *
 * @param {Object} props
 * @param {Object} props.attributes Needs icon, iconStyle, iconShape, iconSize, badgeSize.
 */
export function Badge( { attributes } ) {
	const { icon, iconStyle, iconShape, iconSize, badgeSize } = attributes;
	return (
		<span
			className={ `wpbb-badge is-style-${ iconStyle } is-shape-${ iconShape }` }
			style={ { '--wpbb-badge-size': `${ badgeSize }px` } }
		>
			<Icon name={ icon } size={ iconSize } />
		</span>
	);
}
