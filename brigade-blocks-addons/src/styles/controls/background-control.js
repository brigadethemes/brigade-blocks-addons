/**
 * Style & Layout Engine — Background control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	Button,
	BaseControl,
	FocalPointPicker,
	GradientPicker,
	__experimentalGrid as Grid,
} from '@wordpress/components';
import ColorControl from '../color-control';
import { Toggle, PanelFooter } from './shared';

export function BackgroundPanel( { c } ) {
	const bg = c.get( 'background' ) || {};
	const normal = c.state === 'normal';
	const setBg = ( patch ) =>
		c.set( 'background', patch === null ? undefined : { ...bg, ...patch } );
	const overlay = c.get( 'overlay' ) || {};
	const setOverlay = ( patch ) =>
		c.set(
			'overlay',
			patch === null ? undefined : { ...overlay, ...patch }
		);
	const types = [
		{ value: 'color', label: __( 'Color', 'brigade-blocks-addons' ) },
		{ value: 'gradient', label: __( 'Gradient', 'brigade-blocks-addons' ) },
		...( normal
			? [
					{
						value: 'image',
						label: __( 'Image', 'brigade-blocks-addons' ),
					},
			  ]
			: [] ),
	];

	return (
		<PanelBody
			title={ __( 'Background', 'brigade-blocks-addons' ) }
			initialOpen={ false }
		>
			{ c.has( 'background' ) && (
				<>
					<Toggle
						label={ __( 'Type', 'brigade-blocks-addons' ) }
						value={ bg.type }
						options={ types }
						onChange={ ( type ) =>
							type ? setBg( { type } ) : setBg( null )
						}
					/>
					{ bg.type === 'color' && (
						<ColorControl
							label={ __( 'Color', 'brigade-blocks-addons' ) }
							value={ bg.color }
							onChange={ ( color ) => setBg( { color } ) }
							palettes={ c.palettes }
						/>
					) }
					{ bg.type === 'gradient' && (
						<GradientPicker
							value={ bg.gradient || null }
							gradients={ c.gradients }
							onChange={ ( gradient ) => setBg( { gradient } ) }
							__experimentalIsRenderedInSidebar
						/>
					) }
					{ bg.type === 'image' && (
						<>
							<MediaUploadCheck>
								<MediaUpload
									allowedTypes={ [ 'image' ] }
									value={ bg.image?.id }
									onSelect={ ( m ) =>
										setBg( {
											image: { id: m.id, url: m.url },
										} )
									}
									render={ ( { open } ) => (
										<Button
											variant="secondary"
											onClick={ open }
											__next40pxDefaultSize
										>
											{ bg.image?.url
												? __(
														'Replace image',
														'brigade-blocks-addons'
												  )
												: __(
														'Choose image',
														'brigade-blocks-addons'
												  ) }
										</Button>
									) }
								/>
							</MediaUploadCheck>
							{ bg.image?.url && (
								<>
									<FocalPointPicker
										label={ __(
											'Position',
											'brigade-blocks-addons'
										) }
										url={ bg.image.url }
										value={
											bg.position || { x: 0.5, y: 0.5 }
										}
										onChange={ ( position ) =>
											setBg( { position } )
										}
										__nextHasNoMarginBottom
									/>
									<Grid columns={ 2 }>
										<SelectControl
											label={ __(
												'Size',
												'brigade-blocks-addons'
											) }
											value={ bg.size || 'cover' }
											options={ [
												{
													label: __(
														'Cover',
														'brigade-blocks-addons'
													),
													value: 'cover',
												},
												{
													label: __(
														'Contain',
														'brigade-blocks-addons'
													),
													value: 'contain',
												},
												{
													label: __(
														'Original',
														'brigade-blocks-addons'
													),
													value: 'auto',
												},
											] }
											onChange={ ( size ) =>
												setBg( { size } )
											}
											__nextHasNoMarginBottom
											__next40pxDefaultSize
										/>
										<SelectControl
											label={ __(
												'Repeat',
												'brigade-blocks-addons'
											) }
											value={ bg.repeat || 'no-repeat' }
											options={ [
												{
													label: __(
														'No repeat',
														'brigade-blocks-addons'
													),
													value: 'no-repeat',
												},
												{
													label: __(
														'Repeat',
														'brigade-blocks-addons'
													),
													value: 'repeat',
												},
												{
													label: __(
														'Horizontally',
														'brigade-blocks-addons'
													),
													value: 'repeat-x',
												},
												{
													label: __(
														'Vertically',
														'brigade-blocks-addons'
													),
													value: 'repeat-y',
												},
											] }
											onChange={ ( repeat ) =>
												setBg( { repeat } )
											}
											__nextHasNoMarginBottom
											__next40pxDefaultSize
										/>
									</Grid>
									<ToggleControl
										label={ __(
											'Fixed (parallax)',
											'brigade-blocks-addons'
										) }
										checked={ bg.attachment === 'fixed' }
										onChange={ ( on ) =>
											setBg( {
												attachment: on
													? 'fixed'
													: 'scroll',
											} )
										}
										__nextHasNoMarginBottom
									/>
									<ColorControl
										label={ __(
											'Fallback color',
											'brigade-blocks-addons'
										) }
										value={ bg.color }
										onChange={ ( color ) =>
											setBg( { color } )
										}
										palettes={ c.palettes }
									/>
									<Button
										variant="link"
										isDestructive
										onClick={ () => setBg( null ) }
									>
										{ __(
											'Remove image',
											'brigade-blocks-addons'
										) }
									</Button>
								</>
							) }
						</>
					) }
				</>
			) }
			{ c.has( 'overlay' ) && (
				<BaseControl
					__nextHasNoMarginBottom
					className="wpbb-sc-section"
					label={ __( 'Overlay', 'brigade-blocks-addons' ) }
					id="wpbb-sc-overlay"
				>
					<ColorControl
						label={ __( 'Overlay color', 'brigade-blocks-addons' ) }
						value={ overlay.color }
						onChange={ ( color ) =>
							setOverlay( { color, gradient: undefined } )
						}
						palettes={ c.palettes }
					/>
					<GradientPicker
						value={ overlay.gradient || null }
						gradients={ c.gradients }
						onChange={ ( gradient ) =>
							setOverlay( {
								gradient,
								color: gradient ? undefined : overlay.color,
							} )
						}
						__experimentalIsRenderedInSidebar
					/>
					{ ( overlay.color || overlay.gradient ) && (
						<RangeControl
							label={ __(
								'Overlay opacity',
								'brigade-blocks-addons'
							) }
							value={
								overlay.opacity !== undefined
									? Number( overlay.opacity ) * 100
									: 50
							}
							min={ 0 }
							max={ 100 }
							onChange={ ( v ) =>
								setOverlay( { opacity: ( v ?? 50 ) / 100 } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</BaseControl>
			) }
			<PanelFooter
				onReset={ () => c.reset( [ 'background', 'overlay' ] ) }
			/>
		</PanelBody>
	);
}
