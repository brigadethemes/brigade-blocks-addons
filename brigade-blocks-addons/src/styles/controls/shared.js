/**
 * Style & Layout Engine — small building blocks shared by every control module.
 */
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { useSettings } from '@wordpress/block-editor';
import {
	Button,
	BaseControl,
	SelectControl,
	__experimentalUnitControl as UnitControl,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { DEVICE_LABELS } from '../utils';

export const UNITS = [
	{ value: 'px', label: 'px', default: 0 },
	{ value: '%', label: '%', default: 0 },
	{ value: 'em', label: 'em', default: 0 },
	{ value: 'rem', label: 'rem', default: 0 },
	{ value: 'vw', label: 'vw', default: 0 },
	{ value: 'vh', label: 'vh', default: 0 },
];

/**
 * Panel title with a device chip when the panel's values are per device.
 * @param {Object}  root0
 * @param {Element} root0.children
 * @param {string}  root0.device
 * @param {boolean} root0.responsive
 */
export function Title( { children, device, responsive } ) {
	return (
		<>
			{ children }
			{ responsive && (
				<span className="wpbb-sc-chip">
					{ DEVICE_LABELS[ device ] }
				</span>
			) }
		</>
	);
}

export function Toggle( { label, value, options, onChange } ) {
	return (
		<ToggleGroupControl
			label={ label }
			value={ value ?? '' }
			isBlock
			isDeselectable
			onChange={ ( v ) => onChange( v === value ? undefined : v ) }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		>
			{ options.map( ( o ) => (
				<ToggleGroupControlOption
					key={ o.value }
					value={ o.value }
					label={ o.label }
				/>
			) ) }
		</ToggleGroupControl>
	);
}

export function Unit( { c, prop, label, units = UNITS, min } ) {
	return (
		<UnitControl
			label={ label }
			value={ c.get( prop ) ?? '' }
			placeholder={ c.inherited( prop ) ?? '' }
			units={ units }
			min={ min }
			onChange={ ( v ) => c.set( prop, v ) }
			__next40pxDefaultSize
		/>
	);
}

export function PanelFooter( { onReset } ) {
	return (
		<Button
			variant="link"
			isDestructive
			className="wpbb-sc-reset"
			onClick={ onReset }
		>
			{ __( 'Reset', 'brigade-blocks-addons' ) }
		</Button>
	);
}

/**
 * Length with named modes, e.g. Width: Auto | Full | Custom. Each mode maps to a fixed
 * value except "custom", which shows a unit input. Deselecting clears the value.
 *
 * @param {Object} props
 * @param {Object} props.c     Style context.
 * @param {string} props.prop  Style prop.
 * @param {string} props.label Label.
 * @param {Array}  props.modes [{ value, label, css? }] — css is the stored value.
 * @param {number} props.min
 */
export function ModeLength( { c, prop, label, modes, min = 0 } ) {
	const value = c.get( prop );
	const fixed = modes.find( ( m ) => m.css !== undefined && m.css === value );
	const [ custom, setCustom ] = useState( false );
	let mode = fixed?.value;
	if ( ! mode && ( ( value !== undefined && value !== '' ) || custom ) ) {
		mode = 'custom';
	}
	return (
		<div className="wpbb-sc-mode">
			<Toggle
				label={ label }
				value={ mode }
				options={ modes }
				onChange={ ( v ) => {
					const m = modes.find( ( x ) => x.value === v );
					setCustom( v === 'custom' );
					c.set( prop, m && m.css !== undefined ? m.css : undefined );
				} }
			/>
			{ mode === 'custom' && (
				<UnitControl
					label={ label }
					hideLabelFromVision
					value={ value ?? '' }
					placeholder={ c.inherited( prop ) ?? '' }
					units={ UNITS }
					min={ min }
					onChange={ ( v ) => c.set( prop, v ) }
					__next40pxDefaultSize
				/>
			) }
		</div>
	);
}

/**
 * Two related lengths that can be linked into one value (gap → row/column gap,
 * for example). Linked writes `prop`; unlinked writes `a` and `b`.
 * @param {Object} root0
 * @param {Object} root0.c
 * @param {string} root0.label
 * @param {string} root0.prop
 * @param {string} root0.a
 * @param {string} root0.b
 * @param {Array}  root0.units
 */
/**
 * Spacing presets: the theme's spacing sizes plus the plugin's gap token. Stored as
 * `var:preset|spacing|{slug}` / `var(--wpbb-…)`, which both compilers accept.
 *
 * @return {Array} [{ value, label }]
 */
export function useSpacingPresets() {
	const [ custom, theme, defaults ] = useSettings(
		'spacing.spacingSizes.custom',
		'spacing.spacingSizes.theme',
		'spacing.spacingSizes.default'
	);
	// Like core: a theme's own sizes replace the defaults; custom sizes are added.
	const sizes = [
		...( theme?.length ? theme : defaults || [] ),
		...( custom || [] ),
	];
	return [
		{
			value: 'var(--wpbb-container-gap)',
			label: __( 'Container gap (token)', 'brigade-blocks-addons' ),
		},
		...sizes.map( ( p ) => ( {
			value: `var:preset|spacing|${ p.slug }`,
			label: p.name || p.slug,
		} ) ),
	];
}

const isPreset = ( v ) =>
	typeof v === 'string' &&
	( v.startsWith( 'var:' ) || v.startsWith( 'var(' ) );

/**
 * Length input with a preset picker: choose a spacing preset or "Custom" for a
 * number + unit.
 *
 * @param {Object}   props
 * @param {string}   props.label       Label.
 * @param {string}   props.value       Current value.
 * @param {string}   props.placeholder Inherited value hint.
 * @param {Function} props.onChange    Receives the next value.
 * @param {Array}    props.units       Units for custom values.
 * @param {boolean}  props.hideLabel   Visually hide the label (a parent labels it).
 */
export function PresetLength( {
	label,
	value,
	placeholder,
	onChange,
	units = UNITS,
	hideLabel = false,
} ) {
	const presets = useSpacingPresets();
	const [ custom, setCustom ] = useState( false );
	const preset = isPreset( value ) ? value : '';
	return (
		<div className="wpbb-sc-preset-length">
			<SelectControl
				label={ label }
				hideLabelFromVision={ hideLabel }
				value={ preset || ( custom || value ? 'custom' : '' ) }
				options={ [
					{
						value: '',
						label: __( 'Default', 'brigade-blocks-addons' ),
					},
					...presets,
					{
						value: 'custom',
						label: __( 'Custom', 'brigade-blocks-addons' ),
					},
				] }
				onChange={ ( v ) => {
					setCustom( v === 'custom' );
					onChange( v === 'custom' || v === '' ? undefined : v );
				} }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			{ ! preset && ( custom || value ) && (
				<UnitControl
					label={ label }
					hideLabelFromVision
					value={ value ?? '' }
					placeholder={
						isPreset( placeholder ) ? '' : placeholder ?? ''
					}
					units={ units }
					min={ 0 }
					onChange={ onChange }
					__next40pxDefaultSize
				/>
			) }
		</div>
	);
}

export function LinkedLength( { c, label, prop, a, b, units = UNITS } ) {
	const split = c.get( a ) !== undefined || c.get( b ) !== undefined;
	const [ unlinked, setUnlinked ] = useState( split );
	const isSplit = unlinked || split;
	const toggle = () => {
		if ( isSplit ) {
			const v = c.get( a ) ?? c.get( b );
			c.reset( [ a, b ] );
			if ( v !== undefined ) {
				c.set( prop, v );
			}
		}
		setUnlinked( ! isSplit );
	};
	return (
		<BaseControl
			__nextHasNoMarginBottom
			label={ label }
			id={ `wpbb-sc-${ prop }` }
		>
			<div className="wpbb-sc-row">
				{ isSplit ? (
					<div className="wpbb-sc-pair">
						{ [
							[ a, __( 'Row', 'brigade-blocks-addons' ) ],
							[ b, __( 'Column', 'brigade-blocks-addons' ) ],
						].map( ( [ p, l ] ) => (
							<PresetLength
								key={ p }
								label={ l }
								value={ c.get( p ) }
								placeholder={ c.inherited( p ) }
								units={ units }
								onChange={ ( v ) => c.set( p, v ) }
							/>
						) ) }
					</div>
				) : (
					<PresetLength
						label={ label }
						hideLabel
						value={ c.get( prop ) }
						placeholder={ c.inherited( prop ) }
						units={ units }
						onChange={ ( v ) => c.set( prop, v ) }
					/>
				) }
				<Button
					icon={ isSplit ? 'editor-unlink' : 'admin-links' }
					label={
						isSplit
							? __( 'Link values', 'brigade-blocks-addons' )
							: __(
									'Set row and column separately',
									'brigade-blocks-addons'
							  )
					}
					isPressed={ ! isSplit }
					onClick={ toggle }
					size="compact"
				/>
			</div>
		</BaseControl>
	);
}

/**
 * Options helper: [[value, label], …] → [{ value, label }].
 * @param {Array} list
 */
export const opts = ( list ) =>
	list.map( ( [ value, label ] ) => ( { value, label } ) );
