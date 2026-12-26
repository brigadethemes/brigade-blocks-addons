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
	RangeControl,
	ToggleControl,
	Button,
} from '@wordpress/components';
import { Icon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import { ImageSizeControl, mediaAttributes } from '../../../shared/media';
import {
	SocialList,
	SocialItemsControl,
	SOCIAL_STYLES,
	SOCIAL_SHAPES,
} from '../../../shared/social';

export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const shape = a.layout === 'overlay' ? 'rectangle' : a.imageShape;
	const ratio = shape === 'circle' ? '1/1' : a.aspectRatio;

	const blockProps = useBlockProps( {
		className: [
			'wpbb-team',
			`is-layout-${ a.layout }`,
			`is-style-${ a.cardStyle }`,
			`is-shape-${ shape }`,
			`has-text-align-${ a.textAlign }`,
		].join( ' ' ),
	} );

	const onSelect = ( media ) =>
		setAttributes( mediaAttributes( media, a.sizeSlug ) );

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ a.textAlign }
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
						setAttributes( { textAlign: value || 'center' } )
					}
				/>
			</BlockControls>
			{ !! a.url && (
				<BlockControls group="other">
					<MediaReplaceFlow
						mediaId={ a.id }
						mediaURL={ a.url }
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
					<SelectControl
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ a.layout }
						options={ [
							{
								value: 'stacked',
								label: __(
									'Photo above',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'horizontal',
								label: __(
									'Photo beside',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'overlay',
								label: __(
									'Name over photo',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ set( 'layout' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __( 'Box', 'brigade-blocks-addons' ) }
						value={ a.cardStyle }
						options={ [
							{
								value: 'card',
								label: __( 'Card', 'brigade-blocks-addons' ),
							},
							{
								value: 'tint',
								label: __( 'Tint', 'brigade-blocks-addons' ),
							},
							{
								value: 'plain',
								label: __( 'Plain', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ set( 'cardStyle' ) }
					/>
					<SelectControl
						label={ __( 'Name tag', 'brigade-blocks-addons' ) }
						value={ a.nameTag }
						options={ [ 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ].map(
							( tag ) => ( {
								label: tag.toUpperCase(),
								value: tag,
							} )
						) }
						onChange={ set( 'nameTag' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Photo', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					{ a.layout !== 'overlay' && (
						<Segmented
							label={ __( 'Shape', 'brigade-blocks-addons' ) }
							value={ a.imageShape }
							options={ [
								{
									value: 'rectangle',
									label: __(
										'Rectangle',
										'brigade-blocks-addons'
									),
								},
								{
									value: 'circle',
									label: __(
										'Circle',
										'brigade-blocks-addons'
									),
								},
							] }
							onChange={ set( 'imageShape' ) }
						/>
					) }
					{ shape !== 'circle' && (
						<SelectControl
							label={ __(
								'Aspect ratio',
								'brigade-blocks-addons'
							) }
							value={ a.aspectRatio }
							options={ [
								{ label: '4:5', value: '4/5' },
								{ label: '1:1', value: '1/1' },
								{ label: '3:4', value: '3/4' },
								{ label: '4:3', value: '4/3' },
							] }
							onChange={ set( 'aspectRatio' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<TextareaControl
						label={ __(
							'Alternative text',
							'brigade-blocks-addons'
						) }
						value={ a.alt }
						onChange={ set( 'alt' ) }
						help={ __(
							'Usually the person’s name, e.g. “Portrait of Sam Lee”.',
							'brigade-blocks-addons'
						) }
						__nextHasNoMarginBottom
					/>
					<ImageSizeControl
						id={ a.id }
						value={ a.sizeSlug }
						onChange={ setAttributes }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Social links', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SocialItemsControl
						items={ a.social }
						onChange={ set( 'social' ) }
					/>
					{ a.social.length > 0 && (
						<>
							<Segmented
								label={ __( 'Style', 'brigade-blocks-addons' ) }
								value={ a.socialStyle }
								options={ SOCIAL_STYLES }
								onChange={ set( 'socialStyle' ) }
							/>
							{ a.socialStyle !== 'plain' && (
								<Segmented
									label={ __(
										'Shape',
										'brigade-blocks-addons'
									) }
									value={ a.socialShape }
									options={ SOCIAL_SHAPES }
									onChange={ set( 'socialShape' ) }
								/>
							) }
							<RangeControl
								label={ __(
									'Icon size (px)',
									'brigade-blocks-addons'
								) }
								value={ a.socialSize }
								min={ 12 }
								max={ 32 }
								onChange={ ( v ) =>
									setAttributes( { socialSize: v || 16 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<ToggleControl
								label={ __(
									'Open in new tab',
									'brigade-blocks-addons'
								) }
								checked={ a.newTab }
								onChange={ set( 'newTab' ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div
					className="wpbb-team__media"
					style={ { aspectRatio: ratio } }
				>
					{ a.url ? (
						<img
							className="wpbb-team__img"
							src={ a.url }
							alt={ a.alt }
						/>
					) : (
						<MediaUploadCheck>
							<MediaUpload
								onSelect={ onSelect }
								allowedTypes={ [ 'image' ] }
								value={ a.id }
								render={ ( { open } ) => (
									<Button
										className="wpbb-team__pick"
										onClick={ open }
									>
										<Icon name="user" size={ 28 } />
										{ __(
											'Choose photo',
											'brigade-blocks-addons'
										) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
					) }
				</div>
				<div className="wpbb-team__body">
					<RichText
						tagName={ a.nameTag }
						className="wpbb-team__name"
						value={ a.name }
						onChange={ set( 'name' ) }
						placeholder={ __( 'Name', 'brigade-blocks-addons' ) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<RichText
						tagName="p"
						className="wpbb-team__role"
						value={ a.role }
						onChange={ set( 'role' ) }
						placeholder={ __(
							'Role or job title',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<RichText
						tagName="p"
						className="wpbb-team__bio"
						value={ a.bio }
						onChange={ set( 'bio' ) }
						placeholder={ __(
							'A short bio (optional)…',
							'brigade-blocks-addons'
						) }
					/>
					<SocialList
						items={ a.social }
						style={ a.socialStyle }
						shape={ a.socialShape }
						size={ a.socialSize }
						className="wpbb-team__social"
						showEmpty
					/>
				</div>
			</div>
		</>
	);
}
