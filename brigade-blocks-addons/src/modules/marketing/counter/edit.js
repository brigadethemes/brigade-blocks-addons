import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	RangeControl,
	SelectControl,
	__experimentalNumberControl as NumberControl,
} from '@wordpress/components';
import { IconPicker } from '../../../shared/icons';
import { Badge, BADGE_STYLES } from '../../../shared/badge-controls';
import Segmented from '../../../shared/segmented';
import formatNumber from './format';

export default function Edit( { attributes, setAttributes } ) {
	const {
		start,
		end,
		decimals,
		prefix,
		suffix,
		separator,
		duration,
		title,
		icon,
		iconStyle,
		layout,
		textAlign,
		numberColor,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-counter is-layout-${ layout } has-text-align-${ textAlign } is-number-${ numberColor }`,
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
						setAttributes( { textAlign: value || 'center' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Number', 'brigade-blocks-addons' ) }>
					<NumberControl
						label={ __( 'Count to', 'brigade-blocks-addons' ) }
						value={ end }
						onChange={ ( value ) =>
							setAttributes( { end: parseFloat( value ) || 0 } )
						}
						__next40pxDefaultSize
					/>
					<NumberControl
						label={ __( 'Start from', 'brigade-blocks-addons' ) }
						value={ start }
						onChange={ ( value ) =>
							setAttributes( { start: parseFloat( value ) || 0 } )
						}
						__next40pxDefaultSize
					/>
					<div className="wpbb-inline-fields">
						<TextControl
							label={ __( 'Prefix', 'brigade-blocks-addons' ) }
							value={ prefix }
							onChange={ ( value ) =>
								setAttributes( { prefix: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<TextControl
							label={ __( 'Suffix', 'brigade-blocks-addons' ) }
							value={ suffix }
							onChange={ ( value ) =>
								setAttributes( { suffix: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					</div>
					<RangeControl
						label={ __( 'Decimals', 'brigade-blocks-addons' ) }
						value={ decimals }
						min={ 0 }
						max={ 3 }
						onChange={ ( value ) =>
							setAttributes( { decimals: value || 0 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __(
							'Thousands separator',
							'brigade-blocks-addons'
						) }
						value={ separator }
						options={ [
							{
								label: __(
									'Comma (1,000)',
									'brigade-blocks-addons'
								),
								value: ',',
							},
							{
								label: __(
									'Dot (1.000)',
									'brigade-blocks-addons'
								),
								value: '.',
							},
							{
								label: __(
									'Space (1 000)',
									'brigade-blocks-addons'
								),
								value: ' ',
							},
							{
								label: __(
									'None (1000)',
									'brigade-blocks-addons'
								),
								value: '',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { separator: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __(
							'Animation duration (ms)',
							'brigade-blocks-addons'
						) }
						value={ duration }
						min={ 300 }
						max={ 6000 }
						step={ 100 }
						onChange={ ( value ) =>
							setAttributes( { duration: value || 2000 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Style', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<Segmented
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ layout }
						options={ [
							{
								value: 'stacked',
								label: __( 'Stacked', 'brigade-blocks-addons' ),
							},
							{
								value: 'inline',
								label: __(
									'Icon beside',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					<Segmented
						label={ __( 'Number color', 'brigade-blocks-addons' ) }
						value={ numberColor }
						options={ [
							{
								value: 'ink',
								label: __( 'Dark', 'brigade-blocks-addons' ),
							},
							{
								value: 'brand',
								label: __( 'Brand', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { numberColor: value } )
						}
					/>
					<IconPicker
						value={ icon }
						allowNone
						onChange={ ( value ) =>
							setAttributes( { icon: value } )
						}
					/>
					{ !! icon && (
						<SelectControl
							label={ __(
								'Icon style',
								'brigade-blocks-addons'
							) }
							value={ iconStyle }
							options={ BADGE_STYLES }
							onChange={ ( value ) =>
								setAttributes( { iconStyle: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ !! icon && (
					<Badge
						attributes={ {
							icon,
							iconStyle,
							iconShape: 'circle',
							iconSize: 24,
							badgeSize: 56,
						} }
					/>
				) }
				<div className="wpbb-counter__body">
					<span className="wpbb-counter__number">
						{ prefix }
						{ formatNumber( end, decimals, separator ) }
						{ suffix }
					</span>
					<RichText
						tagName="p"
						className="wpbb-counter__title"
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						placeholder={ __(
							'Projects delivered',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [] }
					/>
				</div>
			</div>
		</>
	);
}
