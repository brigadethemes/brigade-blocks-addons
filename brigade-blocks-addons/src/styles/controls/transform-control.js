/**
 * Style & Layout Engine — Transform control (translate, scale, rotate, skew).
 * Stateful: a hover transform replaces the normal one while hovered.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	RangeControl,
	__experimentalUnitControl as UnitControl,
	__experimentalGrid as Grid,
} from '@wordpress/components';
import { UNITS, PanelFooter } from './shared';

export function TransformPanel( { c } ) {
	const t = c.get( 'transform' ) || {};
	const set = ( key, v ) => {
		const next = { ...t };
		if ( v === undefined || v === '' || v === null ) {
			delete next[ key ];
		} else {
			next[ key ] = v;
		}
		c.set( 'transform', Object.keys( next ).length ? next : undefined );
	};
	const num = ( key ) =>
		t[ key ] !== undefined && t[ key ] !== ''
			? Number( t[ key ] )
			: undefined;
	const range = ( key, label, min, max, step, reset ) => (
		<RangeControl
			key={ key }
			label={ label }
			value={ num( key ) }
			initialPosition={ reset }
			min={ min }
			max={ max }
			step={ step }
			allowReset
			resetFallbackValue={ undefined }
			onChange={ ( v ) =>
				set( key, v === undefined || v === reset ? undefined : v )
			}
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);
	return (
		<PanelBody
			title={ __( 'Transform', 'brigade-blocks-addons' ) }
			initialOpen={ false }
		>
			{ c.state !== 'normal' && (
				<p className="wpbb-sc-help">
					{ __(
						'Replaces the normal transform while in this state — repeat any part you want to keep.',
						'brigade-blocks-addons'
					) }
				</p>
			) }
			<Grid columns={ 2 }>
				{ [
					[ 'translateX', __( 'Move X', 'brigade-blocks-addons' ) ],
					[ 'translateY', __( 'Move Y', 'brigade-blocks-addons' ) ],
				].map( ( [ key, label ] ) => (
					<UnitControl
						key={ key }
						label={ label }
						value={ t[ key ] ?? '' }
						units={ UNITS.filter( ( u ) =>
							[ 'px', '%', 'em', 'rem', 'vw', 'vh' ].includes(
								u.value
							)
						) }
						onChange={ ( v ) => set( key, v ) }
						__next40pxDefaultSize
					/>
				) ) }
			</Grid>
			{ range(
				'scaleX',
				__( 'Scale X', 'brigade-blocks-addons' ),
				0,
				3,
				0.01,
				1
			) }
			{ range(
				'scaleY',
				__( 'Scale Y', 'brigade-blocks-addons' ),
				0,
				3,
				0.01,
				1
			) }
			{ range(
				'rotateZ',
				__( 'Rotate (°)', 'brigade-blocks-addons' ),
				-180,
				180,
				1,
				0
			) }
			{ range(
				'rotateX',
				__( 'Rotate X (°)', 'brigade-blocks-addons' ),
				-180,
				180,
				1,
				0
			) }
			{ range(
				'rotateY',
				__( 'Rotate Y (°)', 'brigade-blocks-addons' ),
				-180,
				180,
				1,
				0
			) }
			{ range(
				'skewX',
				__( 'Skew X (°)', 'brigade-blocks-addons' ),
				-60,
				60,
				1,
				0
			) }
			{ range(
				'skewY',
				__( 'Skew Y (°)', 'brigade-blocks-addons' ),
				-60,
				60,
				1,
				0
			) }
			<PanelFooter onReset={ () => c.reset( [ 'transform' ] ) } />
		</PanelBody>
	);
}
