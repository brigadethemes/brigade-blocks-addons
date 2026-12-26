import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';
import { Icon, IconPicker } from '../../../shared/icons';
import LinkSettings from '../../../shared/link-settings';
import Segmented from '../../../shared/segmented';

export default function Edit( { attributes, setAttributes } ) {
	const {
		text,
		url,
		newTab,
		nofollow,
		variant,
		size,
		icon,
		iconPosition,
		justify,
		fullWidth,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-button is-justify-${ justify }${
			fullWidth ? ' is-full-width' : ''
		}`,
	} );

	const iconEl = icon ? <Icon name={ icon } size={ 18 } /> : null;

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
			<InspectorControls>
				<PanelBody title={ __( 'Button', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ variant }
						options={ [
							{
								label: __(
									'Primary (brand)',
									'brigade-blocks-addons'
								),
								value: 'primary',
							},
							{
								label: __( 'Dark', 'brigade-blocks-addons' ),
								value: 'dark',
							},
							{
								label: __( 'Outline', 'brigade-blocks-addons' ),
								value: 'outline',
							},
							{
								label: __(
									'Text link',
									'brigade-blocks-addons'
								),
								value: 'text',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { variant: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __( 'Size', 'brigade-blocks-addons' ) }
						value={ size }
						options={ [
							{ value: 'sm', label: 'S' },
							{ value: 'md', label: 'M' },
							{ value: 'lg', label: 'L' },
						] }
						onChange={ ( value ) =>
							setAttributes( { size: value } )
						}
					/>
					<ToggleControl
						label={ __( 'Full width', 'brigade-blocks-addons' ) }
						checked={ fullWidth }
						onChange={ ( value ) =>
							setAttributes( { fullWidth: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody title={ __( 'Link', 'brigade-blocks-addons' ) }>
					<LinkSettings
						url={ url }
						newTab={ newTab }
						nofollow={ nofollow }
						onChange={ setAttributes }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Icon', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<IconPicker
						value={ icon }
						allowNone
						onChange={ ( value ) =>
							setAttributes( { icon: value } )
						}
					/>
					{ !! icon && (
						<Segmented
							label={ __(
								'Icon position',
								'brigade-blocks-addons'
							) }
							value={ iconPosition }
							options={ [
								{
									value: 'before',
									label: __(
										'Before',
										'brigade-blocks-addons'
									),
								},
								{
									value: 'after',
									label: __(
										'After',
										'brigade-blocks-addons'
									),
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { iconPosition: value } )
							}
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<span
					className={ `wpbb-button__link is-style-${ variant } is-size-${ size }` }
				>
					{ iconPosition === 'before' && iconEl }
					<RichText
						tagName="span"
						className="wpbb-button__text"
						value={ text }
						onChange={ ( value ) =>
							setAttributes( { text: value } )
						}
						placeholder={ __(
							'Button text…',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
						withoutInteractiveFormatting
					/>
					{ iconPosition === 'after' && iconEl }
				</span>
			</div>
		</>
	);
}
