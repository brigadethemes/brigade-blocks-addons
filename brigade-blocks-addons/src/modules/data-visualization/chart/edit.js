import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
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
import DataEditor from './data-editor';

const TYPES = [
	[ 'bar', __( 'Bar', 'brigade-blocks-addons' ) ],
	[ 'bar-horizontal', __( 'Horizontal bar', 'brigade-blocks-addons' ) ],
	[ 'line', __( 'Line', 'brigade-blocks-addons' ) ],
	[ 'area', __( 'Area', 'brigade-blocks-addons' ) ],
	[ 'pie', __( 'Pie', 'brigade-blocks-addons' ) ],
	[ 'doughnut', __( 'Doughnut', 'brigade-blocks-addons' ) ],
	[ 'radar', __( 'Radar', 'brigade-blocks-addons' ) ],
].map( ( [ value, label ] ) => ( { value, label } ) );

/**
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const [ editing, setEditing ] = useState( false );
	const blockProps = useBlockProps( { className: 'wpbb-chart-editor' } );
	const circular = a.chartType === 'pie' || a.chartType === 'doughnut';
	const bars = a.chartType === 'bar' || a.chartType === 'bar-horizontal';
	const lines = a.chartType === 'line' || a.chartType === 'area';
	const radar = a.chartType === 'radar';
	const fromLink = a.dataSource === 'url';

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Chart', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Type', 'brigade-blocks-addons' ) }
						value={ a.chartType }
						options={ TYPES }
						onChange={ set( 'chartType' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Data', 'brigade-blocks-addons' ) }
						value={ a.dataSource }
						options={ [
							{
								label: __(
									'Typed into the block',
									'brigade-blocks-addons'
								),
								value: 'manual',
							},
							{
								label: __(
									'From a link (CSV or Google Sheets)',
									'brigade-blocks-addons'
								),
								value: 'url',
							},
						] }
						onChange={ set( 'dataSource' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ fromLink && (
						<>
							<TextControl
								type="url"
								label={ __( 'Link', 'brigade-blocks-addons' ) }
								help={ __(
									'A CSV file, or a Google Sheet shared with “Anyone with the link” (or published to the web). First row: series names; first column: labels.',
									'brigade-blocks-addons'
								) }
								value={ a.sourceUrl }
								onChange={ set( 'sourceUrl' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<SelectControl
								label={ __(
									'Check for new data',
									'brigade-blocks-addons'
								) }
								value={ String( a.cacheMinutes ) }
								options={ [
									[
										'5',
										__(
											'Every 5 minutes',
											'brigade-blocks-addons'
										),
									],
									[
										'15',
										__(
											'Every 15 minutes',
											'brigade-blocks-addons'
										),
									],
									[
										'60',
										__(
											'Every hour',
											'brigade-blocks-addons'
										),
									],
									[
										'360',
										__(
											'Every 6 hours',
											'brigade-blocks-addons'
										),
									],
									[
										'1440',
										__(
											'Once a day',
											'brigade-blocks-addons'
										),
									],
								].map( ( [ value, label ] ) => ( {
									value,
									label,
								} ) ) }
								onChange={ ( v ) =>
									setAttributes( {
										cacheMinutes: Number( v ),
									} )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<p>
						{ fromLink &&
							__(
								'Saved data, shown if the link cannot be read:',
								'brigade-blocks-addons'
							) }{ ' ' }
						{ sprintf(
							/* translators: 1: number of rows, 2: number of series */
							__(
								'%1$d rows × %2$d series',
								'brigade-blocks-addons'
							),
							a.labels.length,
							a.datasets.length
						) }
					</p>
					<Button
						variant="secondary"
						onClick={ () => setEditing( true ) }
						__next40pxDefaultSize
					>
						{ __( 'Edit data', 'brigade-blocks-addons' ) }
					</Button>
					<TextControl
						label={ __( 'Title', 'brigade-blocks-addons' ) }
						value={ a.title }
						onChange={ set( 'title' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={ __(
							'Caption (e.g. the source)',
							'brigade-blocks-addons'
						) }
						value={ a.caption }
						onChange={ set( 'caption' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Display', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<RangeControl
						label={ __( 'Height (px)', 'brigade-blocks-addons' ) }
						value={ a.height }
						min={ 160 }
						max={ 800 }
						step={ 10 }
						onChange={ ( v ) =>
							setAttributes( { height: v ?? 320 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ bars && a.datasets.length > 1 && (
						<ToggleControl
							label={ __(
								'Stack the series',
								'brigade-blocks-addons'
							) }
							checked={ a.stacked }
							onChange={ set( 'stacked' ) }
							__nextHasNoMarginBottom
						/>
					) }
					{ lines && (
						<>
							<ToggleControl
								label={ __(
									'Smooth curves',
									'brigade-blocks-addons'
								) }
								checked={ a.smooth }
								onChange={ set( 'smooth' ) }
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __(
									'Points',
									'brigade-blocks-addons'
								) }
								checked={ a.showPoints }
								onChange={ set( 'showPoints' ) }
								__nextHasNoMarginBottom
							/>
							<ToggleControl
								label={ __(
									'Start the axis at zero',
									'brigade-blocks-addons'
								) }
								checked={ a.beginAtZero }
								onChange={ set( 'beginAtZero' ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
					{ radar && (
						<ToggleControl
							label={ __( 'Points', 'brigade-blocks-addons' ) }
							checked={ a.showPoints }
							onChange={ set( 'showPoints' ) }
							__nextHasNoMarginBottom
						/>
					) }
					{ ! circular && (
						<>
							{ ! radar && (
								<ToggleControl
									label={ __(
										'Value labels',
										'brigade-blocks-addons'
									) }
									checked={ a.showValues }
									onChange={ set( 'showValues' ) }
									__nextHasNoMarginBottom
								/>
							) }
							<ToggleControl
								label={ __(
									'Grid lines',
									'brigade-blocks-addons'
								) }
								checked={ a.showGrid }
								onChange={ set( 'showGrid' ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
					<ToggleControl
						label={ __( 'Legend', 'brigade-blocks-addons' ) }
						checked={ a.showLegend }
						onChange={ set( 'showLegend' ) }
						__nextHasNoMarginBottom
					/>
					{ a.chartType === 'doughnut' && (
						<>
							<SelectControl
								label={ __(
									'In the middle',
									'brigade-blocks-addons'
								) }
								value={ a.centerLabel }
								options={ [
									{
										label: __(
											'Total',
											'brigade-blocks-addons'
										),
										value: 'total',
									},
									{
										label: __(
											'Custom text',
											'brigade-blocks-addons'
										),
										value: 'custom',
									},
									{
										label: __(
											'Nothing',
											'brigade-blocks-addons'
										),
										value: 'none',
									},
								] }
								onChange={ set( 'centerLabel' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							{ a.centerLabel === 'custom' && (
								<TextControl
									label={ __(
										'Text',
										'brigade-blocks-addons'
									) }
									value={ a.centerText }
									onChange={ set( 'centerText' ) }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
							) }
						</>
					) }
					<div className="wpbb-chart-editor__affixes">
						<TextControl
							label={ __(
								'Before values',
								'brigade-blocks-addons'
							) }
							placeholder="$"
							value={ a.valuePrefix }
							onChange={ set( 'valuePrefix' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<TextControl
							label={ __(
								'After values',
								'brigade-blocks-addons'
							) }
							placeholder="%"
							value={ a.valueSuffix }
							onChange={ set( 'valueSuffix' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					</div>
					<ToggleControl
						label={ __(
							'Animate when scrolled into view',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Skipped for visitors who prefer reduced motion.',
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
						block="wpbb/chart"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
				<Button
					className="wpbb-chart-editor__edit"
					variant="secondary"
					size="small"
					onClick={ () => setEditing( true ) }
				>
					{ __( 'Edit data', 'brigade-blocks-addons' ) }
				</Button>
			</div>
			{ editing && (
				<DataEditor
					labels={ a.labels }
					datasets={ a.datasets }
					oneSeries={ circular }
					onApply={ ( data ) => setAttributes( data ) }
					onClose={ () => setEditing( false ) }
				/>
			) }
		</>
	);
}
