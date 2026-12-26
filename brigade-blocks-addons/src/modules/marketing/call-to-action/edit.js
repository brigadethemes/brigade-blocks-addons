import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	TextControl,
	Button,
	FocalPointPicker,
	ToggleControl,
	BaseControl,
} from '@wordpress/components';
import { getBlockType } from '@wordpress/blocks';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

// Buttons come from the Content module; fall back to core Buttons if it is switched off,
// so the Marketing module never depends on another module being active.
const HAS_WPBB_BUTTON = () => !! getBlockType( 'wpbb/button' );
export const template = () =>
	HAS_WPBB_BUTTON()
		? [
				[
					'wpbb/button',
					{
						text: __( 'Start a Project', 'brigade-blocks-addons' ),
						url: '#',
					},
				],
				[
					'wpbb/button',
					{
						text: __( 'Talk to us', 'brigade-blocks-addons' ),
						variant: 'outline',
						icon: '',
					},
				],
		  ]
		: [
				[
					'core/buttons',
					{},
					[
						[
							'core/button',
							{
								text: __(
									'Start a Project',
									'brigade-blocks-addons'
								),
							},
						],
					],
				],
		  ];

/**
 * Inline background styles for an image background — mirrors render.php so the
 * editor preview matches the front end.
 *
 * @param {Object} a Block attributes.
 * @return {Object} Style object.
 */
function imageBackground( a ) {
	if ( a.background !== 'image' || ! a.imageUrl ) {
		return {};
	}
	const x = a.focalPoint?.x ?? 0.5;
	const y = a.focalPoint?.y ?? 0.5;
	const fit = a.imageFit || 'cover';
	const pct = ( v ) => `${ Math.round( v * 10000 ) / 100 }%`;
	return {
		backgroundImage: `url(${ a.imageUrl })`,
		...( x !== 0.5 || y !== 0.5
			? { backgroundPosition: `${ pct( x ) } ${ pct( y ) }` }
			: {} ),
		...( fit !== 'cover' ? { backgroundSize: fit } : {} ),
		...( fit !== 'cover' && a.imageRepeat
			? { backgroundRepeat: 'repeat' }
			: {} ),
		...( a.imageFixed ? { backgroundAttachment: 'fixed' } : {} ),
	};
}

export default function Edit( { attributes, setAttributes } ) {
	const {
		eyebrow,
		title,
		text,
		layout,
		background,
		imageId,
		imageUrl,
		overlay,
		textAlign,
		focalPoint,
		imageFit,
		imageRepeat,
		imageFixed,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-cta is-layout-${ layout } is-bg-${ background } has-text-align-${ textAlign }`,
		style: {
			...imageBackground( attributes ),
			'--wpbb-cta-overlay': overlay / 100,
		},
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpbb-cta__actions' },
		{
			allowedBlocks: [ 'wpbb/button', 'core/buttons' ],
			...legacyTemplate( template() ),
			orientation: 'horizontal',
		}
	);

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ textAlign }
					alignmentControls={ [
						{
							align: 'left',
							title: __( 'Align left', 'brigade-blocks-addons' ),
							icon: 'editor-alignleft',
						},
						{
							align: 'center',
							title: __(
								'Align center',
								'brigade-blocks-addons'
							),
							icon: 'editor-aligncenter',
						},
					] }
					onChange={ ( value ) =>
						setAttributes( { textAlign: value || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody
					title={ __( 'Call to Action', 'brigade-blocks-addons' ) }
				>
					<Segmented
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ layout }
						options={ [
							{
								value: 'split',
								label: __(
									'Text | Buttons',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'stacked',
								label: __( 'Stacked', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					<SelectControl
						label={ __( 'Background', 'brigade-blocks-addons' ) }
						value={ background }
						options={ [
							{
								label: __(
									'Dark (ink)',
									'brigade-blocks-addons'
								),
								value: 'ink',
							},
							{
								label: __(
									'Brand (coral)',
									'brigade-blocks-addons'
								),
								value: 'brand',
							},
							{
								label: __( 'Tint', 'brigade-blocks-addons' ),
								value: 'tint',
							},
							{
								label: __( 'Image', 'brigade-blocks-addons' ),
								value: 'image',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { background: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ background === 'image' && (
						<>
							{ imageUrl && (
								<FocalPointPicker
									label={ __(
										'Image position',
										'brigade-blocks-addons'
									) }
									help={ __(
										'Click the preview to choose the point that stays in view.',
										'brigade-blocks-addons'
									) }
									url={ imageUrl }
									value={ focalPoint }
									onDrag={ ( value ) =>
										setAttributes( { focalPoint: value } )
									}
									onChange={ ( value ) =>
										setAttributes( { focalPoint: value } )
									}
									__nextHasNoMarginBottom
								/>
							) }
							<BaseControl
								__nextHasNoMarginBottom
								id="wpbb-cta-image"
								label={
									imageUrl
										? undefined
										: __(
												'Background image',
												'brigade-blocks-addons'
										  )
								}
							>
								<div className="wpbb-cta-media-buttons">
									<MediaUploadCheck>
										<MediaUpload
											allowedTypes={ [ 'image' ] }
											value={ imageId }
											onSelect={ ( media ) =>
												setAttributes( {
													imageId: media.id,
													imageUrl:
														media.sizes?.large
															?.url || media.url,
												} )
											}
											render={ ( { open } ) => (
												<Button
													variant="secondary"
													onClick={ open }
												>
													{ imageUrl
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
									{ imageUrl && (
										<Button
											variant="tertiary"
											isDestructive
											onClick={ () =>
												setAttributes( {
													imageId: 0,
													imageUrl: '',
													focalPoint: {
														x: 0.5,
														y: 0.5,
													},
												} )
											}
										>
											{ __(
												'Remove',
												'brigade-blocks-addons'
											) }
										</Button>
									) }
								</div>
							</BaseControl>
							{ imageUrl && (
								<>
									<SelectControl
										label={ __(
											'Image fit',
											'brigade-blocks-addons'
										) }
										value={ imageFit }
										options={ [
											{
												label: __(
													'Cover (fill, crop edges)',
													'brigade-blocks-addons'
												),
												value: 'cover',
											},
											{
												label: __(
													'Contain (whole image)',
													'brigade-blocks-addons'
												),
												value: 'contain',
											},
											{
												label: __(
													'Original size',
													'brigade-blocks-addons'
												),
												value: 'auto',
											},
										] }
										onChange={ ( value ) =>
											setAttributes( { imageFit: value } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									{ imageFit !== 'cover' && (
										<ToggleControl
											label={ __(
												'Repeat image',
												'brigade-blocks-addons'
											) }
											checked={ imageRepeat }
											onChange={ ( value ) =>
												setAttributes( {
													imageRepeat: value,
												} )
											}
											__nextHasNoMarginBottom
										/>
									) }
									<ToggleControl
										label={ __(
											'Fixed background (parallax)',
											'brigade-blocks-addons'
										) }
										help={ __(
											'The image stays in place while the page scrolls. Most mobile browsers show it as a normal background.',
											'brigade-blocks-addons'
										) }
										checked={ imageFixed }
										onChange={ ( value ) =>
											setAttributes( {
												imageFixed: value,
											} )
										}
										__nextHasNoMarginBottom
									/>
								</>
							) }
							<RangeControl
								label={ __(
									'Overlay darkness (%)',
									'brigade-blocks-addons'
								) }
								value={ overlay }
								min={ 20 }
								max={ 90 }
								onChange={ ( value ) =>
									setAttributes( { overlay: value ?? 60 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<TextControl
						label={ __( 'Eyebrow label', 'brigade-blocks-addons' ) }
						value={ eyebrow }
						onChange={ ( value ) =>
							setAttributes( { eyebrow: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-cta__body">
					{ !! eyebrow && (
						<span className="wpbb-cta__eyebrow">{ eyebrow }</span>
					) }
					<RichText
						tagName="h2"
						className="wpbb-cta__title"
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						placeholder={ __(
							'Ready to start your project?',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<RichText
						tagName="p"
						className="wpbb-cta__text"
						value={ text }
						onChange={ ( value ) =>
							setAttributes( { text: value } )
						}
						placeholder={ __(
							'Tell us what you’re building — we’ll reply within one business day.',
							'brigade-blocks-addons'
						) }
					/>
				</div>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
