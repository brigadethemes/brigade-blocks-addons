import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	TextControl,
	ToolbarGroup,
	ToolbarButton,
	Button,
} from '@wordpress/components';
import { Icon, IconPicker } from '../../../shared/icons';
import LinkSettings from '../../../shared/link-settings';
import Segmented from '../../../shared/segmented';

export default function Edit( { attributes, setAttributes } ) {
	const {
		icon,
		frontTitle,
		frontText,
		frontStyle,
		imageId,
		imageUrl,
		backTitle,
		backText,
		backStyle,
		buttonText,
		url,
		newTab,
		nofollow,
		effect,
		height,
		textAlign,
	} = attributes;
	const [ showBack, setShowBack ] = useState( false );

	const blockProps = useBlockProps( {
		className: `wpbb-flip is-effect-${ effect } has-text-align-${ textAlign }${
			showBack ? ' is-flipped' : ''
		}`,
		style: { '--wpbb-flip-height': `${ height }px` },
	} );

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						isPressed={ ! showBack }
						onClick={ () => setShowBack( false ) }
					>
						{ __( 'Front', 'brigade-blocks-addons' ) }
					</ToolbarButton>
					<ToolbarButton
						isPressed={ showBack }
						onClick={ () => setShowBack( true ) }
					>
						{ __( 'Back', 'brigade-blocks-addons' ) }
					</ToolbarButton>
				</ToolbarGroup>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Flip', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Effect', 'brigade-blocks-addons' ) }
						value={ effect }
						options={ [
							{
								label: __(
									'Flip horizontally',
									'brigade-blocks-addons'
								),
								value: 'flip-y',
							},
							{
								label: __(
									'Flip vertically',
									'brigade-blocks-addons'
								),
								value: 'flip-x',
							},
							{
								label: __( 'Fade', 'brigade-blocks-addons' ),
								value: 'fade',
							},
							{
								label: __(
									'Slide up',
									'brigade-blocks-addons'
								),
								value: 'slide',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { effect: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Height (px)', 'brigade-blocks-addons' ) }
						value={ height }
						min={ 200 }
						max={ 640 }
						step={ 10 }
						onChange={ ( value ) =>
							setAttributes( { height: value || 320 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __(
							'Text alignment',
							'brigade-blocks-addons'
						) }
						value={ textAlign }
						options={ [
							{
								value: 'left',
								label: __( 'Left', 'brigade-blocks-addons' ),
							},
							{
								value: 'center',
								label: __( 'Center', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { textAlign: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Front', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Background', 'brigade-blocks-addons' ) }
						value={ frontStyle }
						options={ [
							{
								label: __(
									'White card',
									'brigade-blocks-addons'
								),
								value: 'light',
							},
							{
								label: __( 'Tint', 'brigade-blocks-addons' ),
								value: 'tint',
							},
							{
								label: __( 'Dark', 'brigade-blocks-addons' ),
								value: 'dark',
							},
							{
								label: __( 'Image', 'brigade-blocks-addons' ),
								value: 'image',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { frontStyle: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ frontStyle === 'image' && (
						<MediaUploadCheck>
							<MediaUpload
								allowedTypes={ [ 'image' ] }
								value={ imageId }
								onSelect={ ( media ) =>
									setAttributes( {
										imageId: media.id,
										imageUrl:
											media.sizes?.large?.url ||
											media.url,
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
					) }
					<IconPicker
						value={ icon }
						allowNone
						onChange={ ( value ) =>
							setAttributes( { icon: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Back', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<Segmented
						label={ __( 'Background', 'brigade-blocks-addons' ) }
						value={ backStyle }
						options={ [
							{
								value: 'brand',
								label: __( 'Brand', 'brigade-blocks-addons' ),
							},
							{
								value: 'dark',
								label: __( 'Dark', 'brigade-blocks-addons' ),
							},
							{
								value: 'tint',
								label: __( 'Tint', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { backStyle: value } )
						}
					/>
					<LinkSettings
						url={ url }
						newTab={ newTab }
						nofollow={ nofollow }
						onChange={ setAttributes }
					/>
					{ !! url && (
						<TextControl
							label={ __(
								'Button text',
								'brigade-blocks-addons'
							) }
							value={ buttonText }
							onChange={ ( value ) =>
								setAttributes( { buttonText: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-flip__inner">
					<div
						className={ `wpbb-flip__face wpbb-flip__front is-style-${ frontStyle }` }
						style={
							frontStyle === 'image' && imageUrl
								? { backgroundImage: `url(${ imageUrl })` }
								: undefined
						}
					>
						{ !! icon && (
							<span
								className="wpbb-badge is-style-warm"
								style={ { '--wpbb-badge-size': '64px' } }
							>
								<Icon name={ icon } size={ 28 } />
							</span>
						) }
						<RichText
							tagName="h3"
							className="wpbb-flip__title"
							value={ frontTitle }
							onChange={ ( value ) =>
								setAttributes( { frontTitle: value } )
							}
							placeholder={ __(
								'Front title',
								'brigade-blocks-addons'
							) }
							allowedFormats={ [] }
						/>
						<RichText
							tagName="p"
							className="wpbb-flip__text"
							value={ frontText }
							onChange={ ( value ) =>
								setAttributes( { frontText: value } )
							}
							placeholder={ __(
								'A short teaser…',
								'brigade-blocks-addons'
							) }
						/>
					</div>
					<div
						className={ `wpbb-flip__face wpbb-flip__back is-style-${ backStyle }` }
					>
						<RichText
							tagName="h3"
							className="wpbb-flip__title"
							value={ backTitle }
							onChange={ ( value ) =>
								setAttributes( { backTitle: value } )
							}
							placeholder={ __(
								'Back title',
								'brigade-blocks-addons'
							) }
							allowedFormats={ [] }
						/>
						<RichText
							tagName="p"
							className="wpbb-flip__text"
							value={ backText }
							onChange={ ( value ) =>
								setAttributes( { backText: value } )
							}
							placeholder={ __(
								'The detail revealed on flip…',
								'brigade-blocks-addons'
							) }
						/>
						{ !! url && (
							<span className="wpbb-flip__button">
								{ buttonText ||
									__(
										'Learn more',
										'brigade-blocks-addons'
									) }
								<Icon name="arrow-right" size={ 18 } />
							</span>
						) }
					</div>
				</div>
			</div>
		</>
	);
}
