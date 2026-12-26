import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl, TextControl } from '@wordpress/components';
import { Icon, IconPicker } from '../../../shared/icons';
import BadgeControls, { Badge } from '../../../shared/badge-controls';
import LinkSettings from '../../../shared/link-settings';
import Segmented from '../../../shared/segmented';

export default function Edit( { attributes, setAttributes } ) {
	const {
		icon,
		title,
		titleTag,
		text,
		url,
		newTab,
		nofollow,
		linkText,
		layout,
		textAlign,
		variant,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-icon-box is-layout-${ layout } is-variant-${ variant } has-text-align-${ textAlign }`,
	} );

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
				<PanelBody title={ __( 'Layout', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Icon position', 'brigade-blocks-addons' ) }
						value={ layout }
						options={ [
							{
								value: 'top',
								label: __( 'Top', 'brigade-blocks-addons' ),
							},
							{
								value: 'left',
								label: __( 'Side', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					<Segmented
						label={ __( 'Box style', 'brigade-blocks-addons' ) }
						value={ variant }
						options={ [
							{
								value: 'card',
								label: __( 'Card', 'brigade-blocks-addons' ),
							},
							{
								value: 'tinted',
								label: __( 'Tinted', 'brigade-blocks-addons' ),
							},
							{
								value: 'plain',
								label: __( 'Plain', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { variant: value } )
						}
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
					title={ __( 'Icon', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<IconPicker
						value={ icon }
						onChange={ ( value ) =>
							setAttributes( { icon: value } )
						}
					/>
					<BadgeControls
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Link', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<LinkSettings
						url={ url }
						newTab={ newTab }
						nofollow={ nofollow }
						onChange={ setAttributes }
					/>
					{ !! url && (
						<TextControl
							label={ __( 'Link text', 'brigade-blocks-addons' ) }
							help={ __(
								'Leave empty to make the whole card clickable via its title.',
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
				{ !! icon && <Badge attributes={ attributes } /> }
				<div className="wpbb-icon-box__body">
					<RichText
						tagName={ titleTag }
						className="wpbb-icon-box__title"
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						placeholder={ __(
							'Feature title',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<RichText
						tagName="p"
						className="wpbb-icon-box__text"
						value={ text }
						onChange={ ( value ) =>
							setAttributes( { text: value } )
						}
						placeholder={ __(
							'Describe the benefit in a sentence or two.',
							'brigade-blocks-addons'
						) }
					/>
					{ !! url && !! linkText && (
						<span className="wpbb-icon-box__more">
							{ linkText }
							<Icon name="arrow-right" size={ 16 } />
						</span>
					) }
				</div>
			</div>
		</>
	);
}
