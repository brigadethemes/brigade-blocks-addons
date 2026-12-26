import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	TextControl,
} from '@wordpress/components';
import { Icon, IconPicker } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';

export default function Edit( { attributes, setAttributes } ) {
	const { lineStyle, weight, width, color, justify, element, text, icon } =
		attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-divider is-justify-${ justify } is-color-${ color } is-line-${ lineStyle }`,
		style: {
			'--wpbb-divider-style': lineStyle,
			'--wpbb-divider-weight': `${ weight }px`,
			'--wpbb-divider-width': `${ width }%`,
		},
	} );

	let label = null;
	if ( element === 'text' && text ) {
		label = <span className="wpbb-divider__text">{ text }</span>;
	} else if ( element === 'icon' && icon ) {
		label = (
			<span className="wpbb-divider__icon">
				<Icon name={ icon } size={ 20 } />
			</span>
		);
	}

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value || 'center' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Line', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ lineStyle }
						options={ [
							{
								label: __( 'Solid', 'brigade-blocks-addons' ),
								value: 'solid',
							},
							{
								label: __( 'Dashed', 'brigade-blocks-addons' ),
								value: 'dashed',
							},
							{
								label: __( 'Dotted', 'brigade-blocks-addons' ),
								value: 'dotted',
							},
							{
								label: __( 'Double', 'brigade-blocks-addons' ),
								value: 'double',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { lineStyle: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __( 'Color', 'brigade-blocks-addons' ) }
						value={ color }
						options={ [
							{
								value: 'border',
								label: __( 'Subtle', 'brigade-blocks-addons' ),
							},
							{
								value: 'brand',
								label: __( 'Brand', 'brigade-blocks-addons' ),
							},
							{
								value: 'ink',
								label: __( 'Dark', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { color: value } )
						}
					/>
					<RangeControl
						label={ __( 'Weight (px)', 'brigade-blocks-addons' ) }
						value={ weight }
						min={ 1 }
						max={ 10 }
						onChange={ ( value ) =>
							setAttributes( { weight: value || 1 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Width (%)', 'brigade-blocks-addons' ) }
						value={ width }
						min={ 5 }
						max={ 100 }
						onChange={ ( value ) =>
							setAttributes( { width: value || 100 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Label', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<Segmented
						label={ __( 'Element', 'brigade-blocks-addons' ) }
						value={ element }
						options={ [
							{
								value: 'none',
								label: __( 'None', 'brigade-blocks-addons' ),
							},
							{
								value: 'text',
								label: __( 'Text', 'brigade-blocks-addons' ),
							},
							{
								value: 'icon',
								label: __( 'Icon', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { element: value } )
						}
					/>
					{ element === 'text' && (
						<TextControl
							label={ __( 'Text', 'brigade-blocks-addons' ) }
							value={ text }
							onChange={ ( value ) =>
								setAttributes( { text: value } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					{ element === 'icon' && (
						<IconPicker
							value={ icon }
							onChange={ ( value ) =>
								setAttributes( { icon: value } )
							}
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-divider__inner">
					<span className="wpbb-divider__line" />
					{ label }
					{ label && <span className="wpbb-divider__line" /> }
				</div>
			</div>
		</>
	);
}
