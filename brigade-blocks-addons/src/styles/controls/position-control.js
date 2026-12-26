/**
 * Style & Layout Engine — Position control (position, offsets, z-index, overflow).
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	SelectControl,
	Notice,
	__experimentalNumberControl as NumberControl,
	__experimentalGrid as Grid,
} from '@wordpress/components';
import { Title, Unit, PanelFooter, opts } from './shared';

const OFFSETS = [ 'top', 'right', 'bottom', 'left' ];

export function PositionPanel( { c } ) {
	const position = c.get( 'position' ) ?? c.inherited( 'position' );
	const offsets = position && position !== 'static';
	const hasOffset = OFFSETS.some(
		( p ) => ( c.get( p ) ?? c.inherited( p ) ) !== undefined
	);

	const setPosition = ( v ) => {
		// Sticky does nothing without an offset: start from the top edge.
		c.patch( {
			position: v || undefined,
			...( v === 'sticky' && ! hasOffset ? { top: '0px' } : {} ),
		} );
	};

	return (
		<PanelBody
			title={
				<Title device={ c.device } responsive>
					{ __( 'Position', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen={ false }
		>
			<SelectControl
				label={ __( 'Position', 'brigade-blocks-addons' ) }
				value={ c.get( 'position' ) ?? '' }
				options={ opts( [
					[ '', __( 'Default', 'brigade-blocks-addons' ) ],
					[ 'relative', __( 'Relative', 'brigade-blocks-addons' ) ],
					[ 'absolute', __( 'Absolute', 'brigade-blocks-addons' ) ],
					[ 'sticky', __( 'Sticky', 'brigade-blocks-addons' ) ],
					[ 'fixed', __( 'Fixed', 'brigade-blocks-addons' ) ],
				] ) }
				onChange={ setPosition }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			{ position === 'absolute' && (
				<p className="wpbb-sc-help">
					{ __(
						'Placed relative to the nearest positioned parent. Brigade Blocks containers are positioned, so the block stays inside its container.',
						'brigade-blocks-addons'
					) }
				</p>
			) }
			{ position === 'sticky' && (
				<Notice status="info" isDismissible={ false }>
					{ __(
						'Sticky needs an offset (Top is set to 0 by default) and stops working if a parent container hides its overflow.',
						'brigade-blocks-addons'
					) }
				</Notice>
			) }
			{ position === 'fixed' && (
				<p className="wpbb-sc-help">
					{ __(
						'Fixed blocks leave the page flow and stay in place while scrolling.',
						'brigade-blocks-addons'
					) }
				</p>
			) }
			{ offsets && (
				<Grid columns={ 2 }>
					{ OFFSETS.map( ( p ) => (
						<Unit
							key={ p }
							c={ c }
							prop={ p }
							label={
								{
									top: __( 'Top', 'brigade-blocks-addons' ),
									right: __(
										'Right',
										'brigade-blocks-addons'
									),
									bottom: __(
										'Bottom',
										'brigade-blocks-addons'
									),
									left: __( 'Left', 'brigade-blocks-addons' ),
								}[ p ]
							}
						/>
					) ) }
				</Grid>
			) }
			<Grid columns={ 2 }>
				<NumberControl
					label={ __( 'Z-index', 'brigade-blocks-addons' ) }
					value={ c.get( 'zIndex' ) ?? '' }
					placeholder={ c.inherited( 'zIndex' ) ?? '' }
					min={ -999 }
					max={ 9999 }
					onChange={ ( v ) =>
						c.set( 'zIndex', v === '' ? undefined : v )
					}
					__next40pxDefaultSize
				/>
				<SelectControl
					label={ __( 'Overflow', 'brigade-blocks-addons' ) }
					value={ c.get( 'overflow' ) ?? '' }
					options={ opts( [
						[ '', __( 'Default', 'brigade-blocks-addons' ) ],
						[ 'visible', __( 'Visible', 'brigade-blocks-addons' ) ],
						[ 'hidden', __( 'Hidden', 'brigade-blocks-addons' ) ],
						[ 'clip', __( 'Clip', 'brigade-blocks-addons' ) ],
						[ 'auto', __( 'Auto', 'brigade-blocks-addons' ) ],
						[ 'scroll', __( 'Scroll', 'brigade-blocks-addons' ) ],
					] ) }
					onChange={ ( v ) => c.set( 'overflow', v || undefined ) }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			</Grid>
			<PanelFooter
				onReset={ () =>
					c.reset( [ 'position', ...OFFSETS, 'zIndex', 'overflow' ] )
				}
			/>
		</PanelBody>
	);
}
