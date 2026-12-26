/**
 * Style & Layout Engine — Border control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	SelectControl,
	Button,
	BaseControl,
	__experimentalUnitControl as UnitControl,
	__experimentalBorderBoxControl as BorderBoxControl,
	__experimentalGrid as Grid,
} from '@wordpress/components';
import ColorControl from '../color-control';
import { UNITS, Title, Unit, PanelFooter } from './shared';

function RadiusControl( { c } ) {
	const value = c.get( 'radius' );
	const split = value && typeof value === 'object';
	const corners = [
		[ 'topLeft', __( 'Top left', 'brigade-blocks-addons' ) ],
		[ 'topRight', __( 'Top right', 'brigade-blocks-addons' ) ],
		[ 'bottomLeft', __( 'Bottom left', 'brigade-blocks-addons' ) ],
		[ 'bottomRight', __( 'Bottom right', 'brigade-blocks-addons' ) ],
	];
	return (
		<BaseControl
			__nextHasNoMarginBottom
			id="wpbb-sc-radius"
			label={ __( 'Radius', 'brigade-blocks-addons' ) }
		>
			<div className="wpbb-sc-row">
				{ ! split && (
					<UnitControl
						value={ value ?? '' }
						placeholder={
							typeof c.inherited( 'radius' ) === 'string'
								? c.inherited( 'radius' )
								: ''
						}
						units={ UNITS.filter( ( u ) =>
							[ 'px', '%', 'em', 'rem' ].includes( u.value )
						) }
						min={ 0 }
						onChange={ ( v ) => c.set( 'radius', v ) }
						__next40pxDefaultSize
					/>
				) }
				<Button
					icon={ split ? 'admin-links' : 'editor-unlink' }
					label={
						split
							? __(
									'Same radius for all corners',
									'brigade-blocks-addons'
							  )
							: __( 'Set each corner', 'brigade-blocks-addons' )
					}
					onClick={ () =>
						c.set(
							'radius',
							split
								? value.topLeft
								: {
										topLeft: value,
										topRight: value,
										bottomRight: value,
										bottomLeft: value,
								  }
						)
					}
					size="compact"
				/>
			</div>
			{ split && (
				<Grid columns={ 2 }>
					{ corners.map( ( [ key, label ] ) => (
						<UnitControl
							key={ key }
							label={ label }
							value={ value[ key ] ?? '' }
							min={ 0 }
							units={ UNITS.filter( ( u ) =>
								[ 'px', '%', 'em', 'rem' ].includes( u.value )
							) }
							onChange={ ( v ) =>
								c.set( 'radius', { ...value, [ key ]: v } )
							}
							__next40pxDefaultSize
						/>
					) ) }
				</Grid>
			) }
		</BaseControl>
	);
}

/**
 * Style for every side at once (the border box control offers solid/dashed/dotted only).
 * @param {Object} root0
 * @param {Object} root0.c
 */
function BorderStyle( { c } ) {
	const value = c.get( 'border' ) || {};
	const sides = [ 'top', 'right', 'bottom', 'left' ];
	const split = sides.some( ( s ) => value[ s ] );
	const current = split
		? [ ...new Set( sides.map( ( s ) => value[ s ]?.style ?? '' ) ) ]
		: [ value.style ?? '' ];
	const setStyle = ( style ) => {
		if ( style === 'none' ) {
			c.set( 'border', { style: 'none' } );
			return;
		}
		if ( split ) {
			const next = { ...value };
			sides.forEach( ( s ) => {
				next[ s ] = {
					...( value[ s ] || {} ),
					style: style || undefined,
				};
			} );
			c.set( 'border', next );
		} else {
			c.set( 'border', { ...value, style: style || undefined } );
		}
	};
	return (
		<SelectControl
			label={ __( 'Border type', 'brigade-blocks-addons' ) }
			value={ current.length === 1 ? current[ 0 ] : '' }
			options={ [
				[ '', __( 'Default', 'brigade-blocks-addons' ) ],
				[ 'none', __( 'None', 'brigade-blocks-addons' ) ],
				[ 'solid', __( 'Solid', 'brigade-blocks-addons' ) ],
				[ 'dashed', __( 'Dashed', 'brigade-blocks-addons' ) ],
				[ 'dotted', __( 'Dotted', 'brigade-blocks-addons' ) ],
				[ 'double', __( 'Double', 'brigade-blocks-addons' ) ],
			].map( ( [ v, label ] ) => ( { value: v, label } ) ) }
			onChange={ setStyle }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);
}

export function BorderPanel( { c } ) {
	const focus = c.state === 'focus' && c.has( 'outline' );
	return (
		<PanelBody
			title={
				<Title
					device={ c.device }
					responsive={ c.state === 'normal' && c.has( 'radius' ) }
				>
					{ __( 'Border', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen={ false }
		>
			{ c.has( 'border' ) && (
				<BorderBoxControl
					label={ __( 'Border', 'brigade-blocks-addons' ) }
					colors={ c.palettes }
					value={ c.get( 'border' ) }
					onChange={ ( v ) => c.set( 'border', v ) }
					enableAlpha
					popoverPlacement="left-start"
					popoverOffset={ 36 }
					__experimentalIsRenderedInSidebar
					__next40pxDefaultSize
				/>
			) }
			{ c.has( 'border' ) && <BorderStyle c={ c } /> }
			{ c.has( 'radius' ) && c.state === 'normal' && (
				<RadiusControl c={ c } />
			) }
			{ focus && (
				<BaseControl
					__nextHasNoMarginBottom
					id="wpbb-sc-focus"
					label={ __( 'Focus indicator', 'brigade-blocks-addons' ) }
					help={ __(
						'Keyboard users rely on a clearly visible focus ring. Keep it at least 2px and high-contrast.',
						'brigade-blocks-addons'
					) }
				>
					<ColorControl
						label={ __( 'Ring color', 'brigade-blocks-addons' ) }
						value={ c.get( 'outlineColor' ) }
						onChange={ ( v ) => c.set( 'outlineColor', v ) }
						palettes={ c.palettes }
					/>
					<Grid columns={ 3 }>
						<SelectControl
							label={ __( 'Style', 'brigade-blocks-addons' ) }
							value={ c.get( 'outlineStyle' ) ?? '' }
							options={ [
								{ label: '—', value: '' },
								{
									label: __(
										'Solid',
										'brigade-blocks-addons'
									),
									value: 'solid',
								},
								{
									label: __(
										'Dashed',
										'brigade-blocks-addons'
									),
									value: 'dashed',
								},
								{
									label: __(
										'Dotted',
										'brigade-blocks-addons'
									),
									value: 'dotted',
								},
							] }
							onChange={ ( v ) => c.set( 'outlineStyle', v ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<Unit
							c={ c }
							prop="outlineWidth"
							label={ __( 'Width', 'brigade-blocks-addons' ) }
							units={ UNITS.slice( 0, 1 ) }
							min={ 0 }
						/>
						<Unit
							c={ c }
							prop="outlineOffset"
							label={ __( 'Offset', 'brigade-blocks-addons' ) }
							units={ UNITS.slice( 0, 1 ) }
						/>
					</Grid>
				</BaseControl>
			) }
			<PanelFooter
				onReset={ () =>
					c.reset( [
						'border',
						'radius',
						'outlineColor',
						'outlineStyle',
						'outlineWidth',
						'outlineOffset',
					] )
				}
			/>
		</PanelBody>
	);
}
