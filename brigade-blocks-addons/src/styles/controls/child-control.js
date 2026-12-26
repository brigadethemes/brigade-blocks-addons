/**
 * Style & Layout Engine — Child item control: how a block behaves inside a flex or grid
 * container (grow, shrink, basis, order, align self, width). Shown for any block —
 * Brigade Blocks or not — whose parent is a Brigade Blocks Container.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	SelectControl,
	__experimentalNumberControl as NumberControl,
	__experimentalGrid as Grid,
} from '@wordpress/components';
import { Title, Unit, ModeLength, PanelFooter, opts } from './shared';

const PROPS = [ 'flexGrow', 'flexShrink', 'flexBasis', 'order', 'selfAlign' ];

function Num( { c, prop, label, min, max, step = 1 } ) {
	return (
		<NumberControl
			label={ label }
			value={ c.get( prop ) ?? '' }
			placeholder={ c.inherited( prop ) ?? '' }
			min={ min }
			max={ max }
			step={ step }
			onChange={ ( v ) => c.set( prop, v === '' ? undefined : v ) }
			__next40pxDefaultSize
		/>
	);
}

export function ChildPanel( { c } ) {
	// Width lives here (not in Sizing) while the block is a container item.
	const withWidth = c.has( 'dimensions' );
	return (
		<PanelBody
			title={
				<Title device={ c.device } responsive>
					{ __( 'Flex item', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen={ !! c.foreign }
		>
			<p className="wpbb-sc-help">
				{ __(
					'How this block sizes and places itself inside its container.',
					'brigade-blocks-addons'
				) }
			</p>
			{ withWidth && (
				<ModeLength
					c={ c }
					prop="width"
					label={ __( 'Width', 'brigade-blocks-addons' ) }
					modes={ [
						{
							value: 'auto',
							label: __( 'Auto', 'brigade-blocks-addons' ),
							css: 'auto',
						},
						{
							value: 'full',
							label: __( 'Full', 'brigade-blocks-addons' ),
							css: '100%',
						},
						{
							value: 'custom',
							label: __( 'Custom', 'brigade-blocks-addons' ),
						},
					] }
				/>
			) }
			<Grid columns={ 2 }>
				<Num
					c={ c }
					prop="flexGrow"
					label={ __( 'Grow', 'brigade-blocks-addons' ) }
					min={ 0 }
					max={ 20 }
				/>
				<Num
					c={ c }
					prop="flexShrink"
					label={ __( 'Shrink', 'brigade-blocks-addons' ) }
					min={ 0 }
					max={ 20 }
				/>
				<Unit
					c={ c }
					prop="flexBasis"
					label={ __( 'Basis', 'brigade-blocks-addons' ) }
					min={ 0 }
				/>
				<Num
					c={ c }
					prop="order"
					label={ __( 'Order', 'brigade-blocks-addons' ) }
					min={ -99 }
					max={ 99 }
				/>
			</Grid>
			<SelectControl
				label={ __( 'Align self', 'brigade-blocks-addons' ) }
				value={ c.get( 'selfAlign' ) ?? '' }
				options={ opts( [
					[ '', __( 'Default', 'brigade-blocks-addons' ) ],
					[ 'auto', __( 'Auto', 'brigade-blocks-addons' ) ],
					[ 'flex-start', __( 'Start', 'brigade-blocks-addons' ) ],
					[ 'center', __( 'Center', 'brigade-blocks-addons' ) ],
					[ 'flex-end', __( 'End', 'brigade-blocks-addons' ) ],
					[ 'stretch', __( 'Stretch', 'brigade-blocks-addons' ) ],
					[ 'baseline', __( 'Baseline', 'brigade-blocks-addons' ) ],
				] ) }
				onChange={ ( v ) => c.set( 'selfAlign', v || undefined ) }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			<PanelFooter
				onReset={ () =>
					c.reset( withWidth ? [ ...PROPS, 'width' ] : PROPS )
				}
			/>
		</PanelBody>
	);
}
