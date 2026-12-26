import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	useBlockProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import './style.scss';

function Edit( { attributes, setAttributes } ) {
	const {
		label,
		value,
		showValue,
		valuePosition,
		color,
		size,
		striped,
		animate,
	} = attributes;
	const blockProps = useBlockProps( {
		className: `wpbb-progress is-color-${ color } is-size-${ size } is-value-${ valuePosition }${
			striped ? ' is-striped' : ''
		}`,
		style: { '--wpbb-progress': `${ value }%` },
	} );
	const valueEl = showValue && (
		<span className="wpbb-progress__value">{ value }%</span>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Progress', 'brigade-blocks-addons' ) }>
					<RangeControl
						label={ __( 'Value (%)', 'brigade-blocks-addons' ) }
						value={ value }
						min={ 0 }
						max={ 100 }
						onChange={ ( v ) => setAttributes( { value: v ?? 0 } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Show percentage',
							'brigade-blocks-addons'
						) }
						checked={ showValue }
						onChange={ ( v ) => setAttributes( { showValue: v } ) }
						__nextHasNoMarginBottom
					/>
					{ showValue && (
						<Segmented
							label={ __(
								'Percentage position',
								'brigade-blocks-addons'
							) }
							value={ valuePosition }
							options={ [
								{
									value: 'above',
									label: __(
										'Beside label',
										'brigade-blocks-addons'
									),
								},
								{
									value: 'inside',
									label: __(
										'Inside bar',
										'brigade-blocks-addons'
									),
								},
							] }
							onChange={ ( v ) =>
								setAttributes( {
									valuePosition: v,
									size:
										v === 'inside' && size === 'sm'
											? 'lg'
											: size,
								} )
							}
						/>
					) }
					<ToggleControl
						label={ __(
							'Fill when scrolled into view',
							'brigade-blocks-addons'
						) }
						checked={ animate }
						onChange={ ( v ) => setAttributes( { animate: v } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Style', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<Segmented
						label={ __( 'Color', 'brigade-blocks-addons' ) }
						value={ color }
						options={ [
							{
								value: 'brand',
								label: __( 'Brand', 'brigade-blocks-addons' ),
							},
							{
								value: 'ink',
								label: __( 'Dark', 'brigade-blocks-addons' ),
							},
							{
								value: 'mint',
								label: __( 'Mint', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( v ) => setAttributes( { color: v } ) }
					/>
					<Segmented
						label={ __( 'Thickness', 'brigade-blocks-addons' ) }
						value={ size }
						options={ [
							{ value: 'sm', label: 'S' },
							{ value: 'md', label: 'M' },
							{ value: 'lg', label: 'L' },
						] }
						onChange={ ( v ) => setAttributes( { size: v } ) }
					/>
					<ToggleControl
						label={ __( 'Striped', 'brigade-blocks-addons' ) }
						checked={ striped }
						onChange={ ( v ) => setAttributes( { striped: v } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-progress__head">
					<RichText
						tagName="span"
						className="wpbb-progress__label"
						value={ label }
						onChange={ ( v ) => setAttributes( { label: v } ) }
						placeholder={ __(
							'Skill or goal',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [] }
					/>
					{ valuePosition === 'above' && valueEl }
				</div>
				<div className="wpbb-progress__track">
					<div className="wpbb-progress__bar">
						{ valuePosition === 'inside' && valueEl }
					</div>
				</div>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'chart' ),
	edit: Edit,
	save: () => null,
} );
