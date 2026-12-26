/**
 * Style system — the block inspector (Styles tab).
 *
 * Top: which part of the block to style (element), which state, which device.
 * Below: only the panels that make sense for that element and state.
 */
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl } from '@wordpress/components';
import {
	inspectorTargets,
	groupAvailable,
	getStyleValue,
	setStyleValue,
	inheritedValue,
	usePalettes,
	useDevice,
} from './utils';
import {
	StateControl,
	ResponsiveControl,
	TypographyPanel,
	ColorsPanel,
	BackgroundPanel,
	BorderPanel,
	ShadowPanel,
	SpacingPanel,
	DimensionsPanel,
	LayoutPanel,
	PositionPanel,
	ChildPanel,
	TransformPanel,
	ResponsivePanel,
	EffectsPanel,
	AttributesControl,
} from './controls';

// Panel → the groups that make it appear. Order follows the documented UI.
const PANELS = [
	[ LayoutPanel, [ 'flex' ] ],
	[ ChildPanel, [ 'child' ] ],
	[ TypographyPanel, [ 'typography' ] ],
	[ ColorsPanel, [ 'color', 'link' ] ],
	[ BackgroundPanel, [ 'background', 'overlay' ] ],
	[ BorderPanel, [ 'border', 'radius', 'outline' ] ],
	[ ShadowPanel, [ 'shadow' ] ],
	[ SpacingPanel, [ 'margin', 'padding' ] ],
	[ DimensionsPanel, [ 'dimensions', 'align', 'content' ] ],
	[ PositionPanel, [ 'position' ] ],
	[ TransformPanel, [ 'transform' ] ],
	[ EffectsPanel, [ 'opacity', 'transition' ] ],
	[ ResponsivePanel, [ 'visibility' ] ],
];

/**
 * @param {Object}   props
 * @param {Object}   props.support         supports.wpbbStyle of the block.
 * @param {Object}   props.style           Current wpbbStyle attribute.
 * @param {Function} props.onChange        Receives the next style.
 * @param {Function} props.onEditingChange Receives { target, state } being edited.
 * @param {string[]} props.extraGroups     Root groups added by context (e.g. flex-item
 *                                         settings inside a container).
 * @param {Object}   props.layout          { type, setType } when the layout type is an attribute.
 * @param {Object}   props.content         { mode, setMode } when content width is an attribute.
 * @param {boolean}  props.foreign         Block doesn't use the engine itself (only
 *                                         container-child settings are offered).
 */
export default function StyleInspector( {
	support,
	style,
	onChange,
	onEditingChange,
	extraGroups = [],
	layout,
	content,
	foreign = false,
} ) {
	const targets = inspectorTargets( support, extraGroups );
	const [ targetKey, setTargetKey ] = useState( targets[ 0 ]?.key );
	const [ state, setStateRaw ] = useState( 'normal' );
	const [ device, setDevice ] = useDevice();
	const { colors, gradients } = usePalettes();

	const target = targets.find( ( t ) => t.key === targetKey ) || targets[ 0 ];
	if ( ! target ) {
		return null;
	}
	const activeState = target.states.includes( state ) ? state : 'normal';

	const setState = ( s ) => {
		setStateRaw( s );
		onEditingChange?.( { target: target.key, state: s } );
	};
	const selectTarget = ( key ) => {
		setTargetKey( key );
		setStateRaw( 'normal' );
		onEditingChange?.( { target: key, state: 'normal' } );
	};

	const adv = style?.adv || {};
	const c = {
		layout: target.key === 'root' ? layout : undefined,
		content: target.key === 'root' ? content : undefined,
		foreign,
		state: activeState,
		device,
		palettes: colors,
		gradients,
		adv,
		has: ( group ) => target.groups.has( group ),
		get: ( prop ) =>
			getStyleValue( style, target.key, activeState, device, prop ),
		inherited: ( prop ) =>
			inheritedValue( style, target.key, activeState, device, prop ),
		set: ( prop, value ) =>
			onChange(
				setStyleValue(
					style,
					target.key,
					activeState,
					device,
					prop,
					value
				)
			),
		patch: ( values ) => {
			let next = style;
			Object.entries( values ).forEach(
				( [ p, v ] ) =>
					( next = setStyleValue(
						next,
						target.key,
						activeState,
						device,
						p,
						v
					) )
			);
			onChange( next );
		},
		reset: ( props ) => {
			let next = style;
			props.forEach(
				( p ) =>
					( next = setStyleValue(
						next,
						target.key,
						activeState,
						device,
						p,
						undefined
					) )
			);
			onChange( next );
		},
		setAdv: ( patch ) => {
			const nextAdv = { ...adv, ...patch };
			Object.keys( nextAdv ).forEach(
				( k ) => nextAdv[ k ] === undefined && delete nextAdv[ k ]
			);
			const next = { ...( style || {} ) };
			if ( Object.keys( nextAdv ).length ) {
				next.adv = nextAdv;
			} else {
				delete next.adv;
			}
			onChange( next );
		},
	};

	const rootTarget = targets.find( ( t ) => t.key === 'root' );
	const panels = PANELS.filter( ( [ , groups ] ) =>
		groups.some( ( g ) => groupAvailable( target.groups, g, activeState ) )
	);

	return (
		<>
			{ rootTarget?.groups.has( 'attributes' ) && (
				<InspectorControls group="advanced">
					<AttributesControl adv={ adv } setAdv={ c.setAdv } />
				</InspectorControls>
			) }
			<InspectorControls group="styles">
				<PanelBody
					title={ __( 'Style', 'brigade-blocks-addons' ) }
					className="wpbb-sc-header"
				>
					{ targets.length > 1 && (
						<SelectControl
							label={ __( 'Element', 'brigade-blocks-addons' ) }
							value={ target.key }
							options={ targets.map( ( t ) => ( {
								label: t.label,
								value: t.key,
							} ) ) }
							onChange={ selectTarget }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<StateControl
						states={ target.states }
						value={ activeState }
						onChange={ setState }
					/>
					<ResponsiveControl
						device={ device }
						onChange={ setDevice }
					/>
					{ activeState !== 'normal' && (
						<p className="wpbb-sc-help">
							{ __(
								'Previewing this state on the canvas. Values left empty keep the normal style.',
								'brigade-blocks-addons'
							) }
						</p>
					) }
				</PanelBody>
				{ panels.map( ( [ Panel ], i ) => (
					<Panel
						key={ `${ target.key }-${ activeState }-${ i }` }
						c={ c }
					/>
				) ) }
			</InspectorControls>
		</>
	);
}
