/**
 * Style & Layout Engine — Effects control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import { PanelBody, RangeControl, SelectControl } from '@wordpress/components';

export function EffectsPanel( { c } ) {
	const opacity = c.get( 'opacity' );
	return (
		<PanelBody
			title={ __( 'Effects', 'brigade-blocks-addons' ) }
			initialOpen={ false }
		>
			{ c.has( 'opacity' ) && (
				<RangeControl
					label={ __( 'Opacity (%)', 'brigade-blocks-addons' ) }
					value={
						opacity !== undefined && opacity !== ''
							? Math.round( Number( opacity ) * 100 )
							: undefined
					}
					min={ 0 }
					max={ 100 }
					allowReset
					onChange={ ( v ) =>
						c.set(
							'opacity',
							v === undefined ? undefined : v / 100
						)
					}
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			) }
			{ c.has( 'transition' ) && c.state === 'normal' && (
				<RangeControl
					label={ __(
						'State transition (ms)',
						'brigade-blocks-addons'
					) }
					help={ __(
						'How quickly hover and focus styles animate in. 0 turns animation off.',
						'brigade-blocks-addons'
					) }
					value={ c.adv.transition ?? 200 }
					min={ 0 }
					max={ 1000 }
					step={ 50 }
					onChange={ ( v ) =>
						c.setAdv( { transition: v === 200 ? undefined : v } )
					}
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			) }
			{ c.has( 'transition' ) &&
				c.state === 'normal' &&
				( c.adv.transition ?? 200 ) > 0 && (
					<SelectControl
						label={ __( 'Timing', 'brigade-blocks-addons' ) }
						value={ c.adv.easing ?? 'ease' }
						options={ [
							[ 'ease', __( 'Ease', 'brigade-blocks-addons' ) ],
							[
								'linear',
								__( 'Linear', 'brigade-blocks-addons' ),
							],
							[
								'ease-in',
								__( 'Ease in', 'brigade-blocks-addons' ),
							],
							[
								'ease-out',
								__( 'Ease out', 'brigade-blocks-addons' ),
							],
							[
								'ease-in-out',
								__(
									'Ease in and out',
									'brigade-blocks-addons'
								),
							],
						].map( ( [ value, label ] ) => ( { value, label } ) ) }
						onChange={ ( v ) =>
							c.setAdv( { easing: v === 'ease' ? undefined : v } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				) }
		</PanelBody>
	);
}
