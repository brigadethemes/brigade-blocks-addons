/**
 * Style & Layout Engine — Shadow control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	RangeControl,
	ToggleControl,
	Button,
} from '@wordpress/components';
import ColorControl from '../color-control';
import { PanelFooter } from './shared';

export function ShadowPanel( { c } ) {
	const value = c.get( 'shadow' );
	const layers = Array.isArray( value ) ? value : [];
	const setLayer = ( i, patch ) =>
		c.set(
			'shadow',
			layers.map( ( l, j ) => ( j === i ? { ...l, ...patch } : l ) )
		);
	const px = ( v ) => parseFloat( v ) || 0;

	return (
		<PanelBody
			title={ __( 'Box Shadow', 'brigade-blocks-addons' ) }
			initialOpen={ false }
		>
			<ToggleControl
				label={ __( 'Remove shadow', 'brigade-blocks-addons' ) }
				help={ __(
					'Turns off any built-in shadow of this element.',
					'brigade-blocks-addons'
				) }
				checked={ value === 'none' }
				onChange={ ( on ) =>
					c.set( 'shadow', on ? 'none' : undefined )
				}
				__nextHasNoMarginBottom
			/>
			{ value !== 'none' && (
				<>
					{ layers.map( ( l, i ) => (
						<div key={ i } className="wpbb-sc-shadow">
							<div className="wpbb-sc-row">
								<strong>
									{ /* translators: %d: shadow layer number */ }
									{ __( 'Shadow', 'brigade-blocks-addons' ) }{ ' ' }
									{ i + 1 }
								</strong>
								<Button
									icon="no-alt"
									size="compact"
									label={ __(
										'Remove shadow layer',
										'brigade-blocks-addons'
									) }
									onClick={ () =>
										c.set(
											'shadow',
											layers.filter( ( _, j ) => j !== i )
										)
									}
								/>
							</div>
							<ColorControl
								label={ __( 'Color', 'brigade-blocks-addons' ) }
								value={ l.color }
								onChange={ ( color ) =>
									setLayer( i, { color } )
								}
								palettes={ c.palettes }
							/>
							<RangeControl
								label={ __(
									'Horizontal',
									'brigade-blocks-addons'
								) }
								value={ px( l.x ) }
								min={ -50 }
								max={ 50 }
								onChange={ ( v ) =>
									setLayer( i, { x: `${ v ?? 0 }px` } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Vertical',
									'brigade-blocks-addons'
								) }
								value={ px( l.y ) }
								min={ -50 }
								max={ 50 }
								onChange={ ( v ) =>
									setLayer( i, { y: `${ v ?? 0 }px` } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __( 'Blur', 'brigade-blocks-addons' ) }
								value={ px( l.blur ) }
								min={ 0 }
								max={ 100 }
								onChange={ ( v ) =>
									setLayer( i, { blur: `${ v ?? 0 }px` } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Spread',
									'brigade-blocks-addons'
								) }
								value={ px( l.spread ) }
								min={ -50 }
								max={ 50 }
								onChange={ ( v ) =>
									setLayer( i, { spread: `${ v ?? 0 }px` } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<ToggleControl
								label={ __(
									'Inner shadow',
									'brigade-blocks-addons'
								) }
								checked={ !! l.inset }
								onChange={ ( inset ) =>
									setLayer( i, { inset } )
								}
								__nextHasNoMarginBottom
							/>
						</div>
					) ) }
					{ layers.length < 4 && (
						<Button
							variant="secondary"
							icon="plus-alt2"
							onClick={ () =>
								c.set( 'shadow', [
									...layers,
									{
										x: '0px',
										y: '8px',
										blur: '24px',
										spread: '0px',
										color: 'rgba(35, 36, 57, 0.12)',
									},
								] )
							}
							__next40pxDefaultSize
						>
							{ layers.length
								? __(
										'Add another shadow',
										'brigade-blocks-addons'
								  )
								: __( 'Add shadow', 'brigade-blocks-addons' ) }
						</Button>
					) }
				</>
			) }
			<PanelFooter onReset={ () => c.reset( [ 'shadow' ] ) } />
		</PanelBody>
	);
}
