import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	RangeControl,
	Button,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import Repeater from '../../../shared/repeater';

/**
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps();

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Items', 'brigade-blocks-addons' ) }>
					<Repeater
						items={ a.items }
						onChange={ set( 'items' ) }
						newItem={ () => ( {
							label: '',
							value: 50,
							max: 100,
							color: '',
						} ) }
						itemLabel={ ( item, i ) =>
							item.label ||
							sprintf(
								/* translators: %d: item number */
								__( 'Item %d', 'brigade-blocks-addons' ),
								i + 1
							)
						}
						addLabel={ __( 'Add item', 'brigade-blocks-addons' ) }
						max={ 12 }
						renderItem={ ( item, update ) => (
							<>
								<TextControl
									label={ __(
										'Label',
										'brigade-blocks-addons'
									) }
									value={ item.label || '' }
									onChange={ ( label ) =>
										update( { label } )
									}
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
								<div className="wpbb-progress-editor__pair">
									<TextControl
										type="number"
										label={ __(
											'Value',
											'brigade-blocks-addons'
										) }
										value={ item.value ?? '' }
										onChange={ ( v ) =>
											update( {
												value:
													v === '' ? 0 : Number( v ),
											} )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										type="number"
										label={ __(
											'Out of',
											'brigade-blocks-addons'
										) }
										value={ item.max ?? 100 }
										onChange={ ( v ) =>
											update( {
												max:
													v === ''
														? 100
														: Number( v ),
											} )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
								</div>
								<div className="wpbb-progress-editor__color">
									<input
										type="color"
										value={ item.color || '#f26440' }
										onChange={ ( e ) =>
											update( { color: e.target.value } )
										}
										aria-label={ __(
											'Colour',
											'brigade-blocks-addons'
										) }
									/>
									<span>
										{ item.color
											? item.color
											: __(
													'Palette colour',
													'brigade-blocks-addons'
											  ) }
									</span>
									{ item.color && (
										<Button
											size="small"
											variant="tertiary"
											onClick={ () =>
												update( { color: '' } )
											}
										>
											{ __(
												'Reset',
												'brigade-blocks-addons'
											) }
										</Button>
									) }
								</div>
							</>
						) }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Display', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Shape', 'brigade-blocks-addons' ) }
						value={ a.shape }
						options={ [
							{
								label: __( 'Ring', 'brigade-blocks-addons' ),
								value: 'ring',
							},
							{
								label: __(
									'Half circle (gauge)',
									'brigade-blocks-addons'
								),
								value: 'semicircle',
							},
						] }
						onChange={ set( 'shape' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Size (px)', 'brigade-blocks-addons' ) }
						value={ a.size }
						min={ 80 }
						max={ 400 }
						step={ 10 }
						onChange={ ( v ) =>
							setAttributes( { size: v ?? 160 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Thickness', 'brigade-blocks-addons' ) }
						value={ a.thickness }
						min={ 2 }
						max={ 30 }
						onChange={ ( v ) =>
							setAttributes( { thickness: v ?? 10 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Rounded ends', 'brigade-blocks-addons' ) }
						checked={ a.roundCaps }
						onChange={ set( 'roundCaps' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Show', 'brigade-blocks-addons' ) }
						value={ a.display }
						options={ [
							{
								label: __(
									'Percentage',
									'brigade-blocks-addons'
								),
								value: 'percent',
							},
							{
								label: __( 'Value', 'brigade-blocks-addons' ),
								value: 'value',
							},
						] }
						onChange={ set( 'display' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.display === 'value' && (
						<div className="wpbb-progress-editor__pair">
							<TextControl
								label={ __(
									'Before',
									'brigade-blocks-addons'
								) }
								placeholder="$"
								value={ a.valuePrefix }
								onChange={ set( 'valuePrefix' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<TextControl
								label={ __( 'After', 'brigade-blocks-addons' ) }
								placeholder="k"
								value={ a.valueSuffix }
								onChange={ set( 'valueSuffix' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</div>
					) }
					<ToggleControl
						label={ __(
							'Animate when scrolled into view',
							'brigade-blocks-addons'
						) }
						checked={ a.animate }
						onChange={ set( 'animate' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/progress-chart"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
