import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	RangeControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import Repeater from '../../../shared/repeater';
import { IconPicker } from '../../../shared/icons';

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
				<PanelBody title={ __( 'Cards', 'brigade-blocks-addons' ) }>
					<Repeater
						items={ a.items }
						onChange={ set( 'items' ) }
						newItem={ () => ( {
							label: '',
							value: 0,
							prefix: '',
							suffix: '',
							change: '',
							trend: 'none',
							goodWhen: 'up',
							icon: '',
							sparkline: '',
						} ) }
						itemLabel={ ( item, i ) =>
							item.label ||
							sprintf(
								/* translators: %d: card number */
								__( 'Card %d', 'brigade-blocks-addons' ),
								i + 1
							)
						}
						addLabel={ __( 'Add card', 'brigade-blocks-addons' ) }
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
										label={ __(
											'Before',
											'brigade-blocks-addons'
										) }
										placeholder="$"
										value={ item.prefix || '' }
										onChange={ ( prefix ) =>
											update( { prefix } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										type="number"
										label={ __(
											'Value',
											'brigade-blocks-addons'
										) }
										value={ item.value ?? '' }
										onChange={ ( value ) =>
											update( { value } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<TextControl
										label={ __(
											'After',
											'brigade-blocks-addons'
										) }
										placeholder="%"
										value={ item.suffix || '' }
										onChange={ ( suffix ) =>
											update( { suffix } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
								</div>
								<TextControl
									label={ __(
										'Change',
										'brigade-blocks-addons'
									) }
									placeholder="+12%"
									help={ __(
										'Optional, e.g. “+12% vs last month”.',
										'brigade-blocks-addons'
									) }
									value={ item.change || '' }
									onChange={ ( change ) =>
										update( { change } )
									}
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
								<div className="wpbb-progress-editor__pair">
									<SelectControl
										label={ __(
											'Trend',
											'brigade-blocks-addons'
										) }
										value={ item.trend || 'none' }
										options={ [
											{
												label: __(
													'None',
													'brigade-blocks-addons'
												),
												value: 'none',
											},
											{
												label: __(
													'Up',
													'brigade-blocks-addons'
												),
												value: 'up',
											},
											{
												label: __(
													'Down',
													'brigade-blocks-addons'
												),
												value: 'down',
											},
										] }
										onChange={ ( trend ) =>
											update( { trend } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
									<SelectControl
										label={ __(
											'Good when',
											'brigade-blocks-addons'
										) }
										value={ item.goodWhen || 'up' }
										options={ [
											{
												label: __(
													'Up',
													'brigade-blocks-addons'
												),
												value: 'up',
											},
											{
												label: __(
													'Down',
													'brigade-blocks-addons'
												),
												value: 'down',
											},
										] }
										onChange={ ( goodWhen ) =>
											update( { goodWhen } )
										}
										__nextHasNoMarginBottom
										__next40pxDefaultSize
									/>
								</div>
								<IconPicker
									label={ __(
										'Icon',
										'brigade-blocks-addons'
									) }
									value={ item.icon || '' }
									onChange={ ( icon ) => update( { icon } ) }
									allowNone
								/>
								<TextControl
									label={ __(
										'Sparkline values',
										'brigade-blocks-addons'
									) }
									placeholder="12, 15, 14, 18, 22"
									help={ __(
										'Optional: a few numbers separated by commas.',
										'brigade-blocks-addons'
									) }
									value={ item.sparkline || '' }
									onChange={ ( sparkline ) =>
										update( { sparkline } )
									}
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
							</>
						) }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Layout', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					{ [
						[
							'columns',
							__( 'Columns (desktop)', 'brigade-blocks-addons' ),
							6,
							4,
						],
						[
							'columnsTablet',
							__( 'Columns (tablet)', 'brigade-blocks-addons' ),
							4,
							2,
						],
						[
							'columnsMobile',
							__( 'Columns (mobile)', 'brigade-blocks-addons' ),
							2,
							1,
						],
					].map( ( [ key, label, max, fallback ] ) => (
						<RangeControl
							key={ key }
							label={ label }
							value={ a[ key ] }
							min={ 1 }
							max={ max }
							onChange={ ( v ) =>
								setAttributes( { [ key ]: v ?? fallback } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) ) }
					<SelectControl
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ a.cardStyle }
						options={ [
							{
								label: __( 'Card', 'brigade-blocks-addons' ),
								value: 'card',
							},
							{
								label: __( 'Tinted', 'brigade-blocks-addons' ),
								value: 'tint',
							},
							{
								label: __( 'Plain', 'brigade-blocks-addons' ),
								value: 'plain',
							},
						] }
						onChange={ set( 'cardStyle' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Icons', 'brigade-blocks-addons' ) }
						checked={ a.showIcons }
						onChange={ set( 'showIcons' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Sparklines', 'brigade-blocks-addons' ) }
						checked={ a.showSparklines }
						onChange={ set( 'showSparklines' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Count up when scrolled into view',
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
						block="wpbb/stat-cards"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
