import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
	MediaUpload,
	MediaUploadCheck,
	MediaReplaceFlow,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextareaControl,
	TextControl,
	Button,
} from '@wordpress/components';
import { Icon } from '../../../shared/icons';
import LinkSettings from '../../../shared/link-settings';
import Segmented from '../../../shared/segmented';
import {
	ASPECT_RATIOS,
	ImageSizeControl,
	mediaAttributes,
} from '../../../shared/media';

export default function Edit( { attributes, setAttributes } ) {
	const {
		id,
		url,
		alt,
		sizeSlug,
		aspectRatio,
		title,
		titleTag,
		text,
		linkText,
		href,
		newTab,
		nofollow,
		layout,
		textAlign,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-image-box is-layout-${ layout } has-text-align-${ textAlign }${
			href ? ' is-linked' : ''
		}`,
	} );

	const onSelect = ( media ) =>
		setAttributes( mediaAttributes( media, sizeSlug ) );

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
			{ !! url && (
				<BlockControls group="other">
					<MediaReplaceFlow
						mediaId={ id }
						mediaURL={ url }
						allowedTypes={ [ 'image' ] }
						accept="image/*"
						onSelect={ onSelect }
						onSelectURL={ ( value ) =>
							setAttributes( { url: value, id: 0 } )
						}
					/>
				</BlockControls>
			) }
			<InspectorControls>
				<PanelBody title={ __( 'Layout', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ layout }
						options={ [
							{
								value: 'stacked',
								label: __( 'Stacked', 'brigade-blocks-addons' ),
							},
							{
								value: 'overlay',
								label: __( 'Overlay', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					<SelectControl
						label={ __(
							'Image aspect ratio',
							'brigade-blocks-addons'
						) }
						value={ aspectRatio }
						options={ ASPECT_RATIOS }
						onChange={ ( value ) =>
							setAttributes( { aspectRatio: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Title tag', 'brigade-blocks-addons' ) }
						value={ titleTag }
						options={ [ 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ].map(
							( tag ) => ( {
								label: tag.toUpperCase(),
								value: tag,
							} )
						) }
						onChange={ ( value ) =>
							setAttributes( { titleTag: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Image', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<TextareaControl
						label={ __(
							'Alternative text',
							'brigade-blocks-addons'
						) }
						value={ alt }
						onChange={ ( value ) =>
							setAttributes( { alt: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ImageSizeControl
						id={ id }
						value={ sizeSlug }
						onChange={ setAttributes }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Link', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<LinkSettings
						url={ href }
						newTab={ newTab }
						nofollow={ nofollow }
						onChange={ ( { url: value, ...rest } ) =>
							setAttributes(
								value !== undefined
									? { href: value, ...rest }
									: rest
							)
						}
					/>
					{ !! href && (
						<TextControl
							label={ __( 'Link text', 'brigade-blocks-addons' ) }
							help={ __(
								'Leave empty to link the whole card through its title.',
								'brigade-blocks-addons'
							) }
							value={ linkText }
							onChange={ ( value ) =>
								setAttributes( { linkText: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div
					className="wpbb-image-box__media"
					style={ {
						aspectRatio:
							aspectRatio !== 'auto' ? aspectRatio : undefined,
					} }
				>
					{ url ? (
						<img src={ url } alt={ alt } />
					) : (
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelect }
								allowedTypes={ [ 'image' ] }
								value={ id }
								render={ ( { open } ) => (
									<Button
										className="wpbb-image-box__pick"
										onClick={ open }
									>
										<Icon name="image" size={ 28 } />
										{ __(
											'Choose image',
											'brigade-blocks-addons'
										) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
					) }
				</div>
				<div className="wpbb-image-box__body">
					<RichText
						tagName={ titleTag }
						className="wpbb-image-box__title"
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						placeholder={ __(
							'Card title',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<RichText
						tagName="p"
						className="wpbb-image-box__text"
						value={ text }
						onChange={ ( value ) =>
							setAttributes( { text: value } )
						}
						placeholder={ __(
							'A short description…',
							'brigade-blocks-addons'
						) }
					/>
					{ !! href && !! linkText && (
						<span className="wpbb-image-box__more">
							{ linkText }
							<Icon name="arrow-right" size={ 16 } />
						</span>
					) }
				</div>
			</div>
		</>
	);
}
