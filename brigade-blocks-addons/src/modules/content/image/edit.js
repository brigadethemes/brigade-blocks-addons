import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
	MediaPlaceholder,
	MediaReplaceFlow,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextareaControl,
	ToggleControl,
	RangeControl,
} from '@wordpress/components';
import { blockIcon } from '../../../shared/icons';
import LinkSettings from '../../../shared/link-settings';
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
		caption,
		sizeSlug,
		aspectRatio,
		hover,
		rounded,
		justify,
		maxWidth,
		href,
		newTab,
		nofollow,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-image is-justify-${ justify } has-hover-${ hover }${
			rounded ? ' is-rounded' : ''
		}`,
	} );

	const onSelect = ( media ) =>
		setAttributes( mediaAttributes( media, sizeSlug ) );

	if ( ! url ) {
		return (
			<div { ...blockProps }>
				<MediaPlaceholder
					icon={ blockIcon( 'image' ).src }
					labels={ { title: __( 'Image', 'brigade-blocks-addons' ) } }
					accept="image/*"
					allowedTypes={ [ 'image' ] }
					onSelect={ onSelect }
					onSelectURL={ ( value ) =>
						setAttributes( { url: value, id: 0 } )
					}
				/>
			</div>
		);
	}

	const frameStyle = {
		aspectRatio: aspectRatio !== 'auto' ? aspectRatio : undefined,
		maxWidth: maxWidth ? `${ maxWidth }px` : undefined,
	};

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value || 'left' } )
					}
				/>
			</BlockControls>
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
			<InspectorControls>
				<PanelBody title={ __( 'Image', 'brigade-blocks-addons' ) }>
					<TextareaControl
						label={ __(
							'Alternative text',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Describe the image for screen readers. Leave empty if decorative.',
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
					<SelectControl
						label={ __( 'Aspect ratio', 'brigade-blocks-addons' ) }
						value={ aspectRatio }
						options={ ASPECT_RATIOS }
						onChange={ ( value ) =>
							setAttributes( { aspectRatio: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __(
							'Max width (px, 0 = fill)',
							'brigade-blocks-addons'
						) }
						value={ maxWidth }
						min={ 0 }
						max={ 1600 }
						step={ 10 }
						onChange={ ( value ) =>
							setAttributes( { maxWidth: value || 0 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Hover effect', 'brigade-blocks-addons' ) }
						value={ hover }
						options={ [
							{
								label: __( 'None', 'brigade-blocks-addons' ),
								value: 'none',
							},
							{
								label: __( 'Zoom', 'brigade-blocks-addons' ),
								value: 'zoom',
							},
							{
								label: __( 'Lift', 'brigade-blocks-addons' ),
								value: 'lift',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { hover: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Rounded corners',
							'brigade-blocks-addons'
						) }
						checked={ rounded }
						onChange={ ( value ) =>
							setAttributes( { rounded: value } )
						}
						__nextHasNoMarginBottom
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
				</PanelBody>
			</InspectorControls>
			<figure { ...blockProps }>
				<div className="wpbb-image__frame" style={ frameStyle }>
					<img src={ url } alt={ alt } />
				</div>
				<RichText
					tagName="figcaption"
					className="wpbb-image__caption"
					value={ caption }
					onChange={ ( value ) =>
						setAttributes( { caption: value } )
					}
					placeholder={ __( 'Add caption', 'brigade-blocks-addons' ) }
				/>
			</figure>
		</>
	);
}
