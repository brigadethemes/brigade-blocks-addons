/**
 * Chart data editor: a spreadsheet-like grid in a modal (labels × series), with
 * paste-from-spreadsheet. Edits a draft; "Apply" saves it to the block.
 */
import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { Modal, Button, TextareaControl, Notice } from '@wordpress/components';

const MAX_ROWS = 60;
const MAX_SERIES = 8;

/**
 * Parse pasted rows (tabs from spreadsheets, or commas/semicolons).
 * First row: series names (its first cell is ignored). Other rows: label, values…
 *
 * @param {string} text Pasted text.
 * @return {Object|null} { labels, datasets } or null.
 */
export function parseTable( text ) {
	const lines = text
		.split( /\r?\n/ )
		.map( ( l ) => l.trim() )
		.filter( Boolean );
	if ( lines.length < 2 ) {
		return null;
	}
	const sep = lines[ 0 ].includes( '\t' ) ? '\t' : /[;,]/;
	const rows = lines.map( ( l ) => l.split( sep ).map( ( c ) => c.trim() ) );
	const names = rows[ 0 ].slice( 1, MAX_SERIES + 1 );
	const body = rows.slice( 1, MAX_ROWS + 1 );
	const num = ( c ) => {
		const n = parseFloat( String( c ).replace( /[^\d.\-]/g, '' ) );
		return Number.isFinite( n ) ? n : null;
	};
	return {
		labels: body.map( ( r ) => r[ 0 ] || '' ),
		datasets: names.map( ( name, s ) => ( {
			label: name,
			color: '',
			values: body.map( ( r ) => num( r[ s + 1 ] ) ),
		} ) ),
	};
}

/**
 * @param {Object}   props
 * @param {string[]} props.labels    Labels.
 * @param {Object[]} props.datasets  Series.
 * @param {boolean}  props.oneSeries Pie/doughnut: only the first series is drawn.
 * @param {Function} props.onApply   Receives { labels, datasets }.
 * @param {Function} props.onClose   Close.
 */
export default function DataEditor( {
	labels,
	datasets,
	oneSeries,
	onApply,
	onClose,
} ) {
	const [ rows, setRows ] = useState( () => [ ...labels ] );
	const [ series, setSeries ] = useState( () =>
		datasets.map( ( d ) => ( {
			label: d.label || '',
			color: d.color || '',
			values: labels.map( ( _, i ) =>
				d.values?.[ i ] === null || d.values?.[ i ] === undefined
					? ''
					: String( d.values[ i ] )
			),
		} ) )
	);
	const [ paste, setPaste ] = useState( '' );
	const [ pasteError, setPasteError ] = useState( false );

	const setCell = ( s, i, value ) =>
		setSeries(
			series.map( ( d, k ) =>
				k === s
					? {
							...d,
							values: d.values.map( ( v, j ) =>
								j === i ? value : v
							),
					  }
					: d
			)
		);
	const setSeriesProp = ( s, key, value ) =>
		setSeries(
			series.map( ( d, k ) => ( k === s ? { ...d, [ key ]: value } : d ) )
		);

	const addRow = () => {
		setRows( [ ...rows, '' ] );
		setSeries(
			series.map( ( d ) => ( { ...d, values: [ ...d.values, '' ] } ) )
		);
	};
	const removeRow = ( i ) => {
		setRows( rows.filter( ( _, j ) => j !== i ) );
		setSeries(
			series.map( ( d ) => ( {
				...d,
				values: d.values.filter( ( _, j ) => j !== i ),
			} ) )
		);
	};
	const addSeries = () =>
		setSeries( [
			...series,
			{
				label: sprintf(
					/* translators: %d: series number */
					__( 'Series %d', 'brigade-blocks-addons' ),
					series.length + 1
				),
				color: '',
				values: rows.map( () => '' ),
			},
		] );
	const removeSeries = ( s ) =>
		setSeries( series.filter( ( _, k ) => k !== s ) );

	const importPaste = () => {
		const parsed = parseTable( paste );
		if ( ! parsed || ! parsed.datasets.length ) {
			setPasteError( true );
			return;
		}
		setPasteError( false );
		setRows( parsed.labels );
		setSeries(
			parsed.datasets.map( ( d ) => ( {
				...d,
				values: d.values.map( ( v ) =>
					v === null ? '' : String( v )
				),
			} ) )
		);
		setPaste( '' );
	};

	const apply = () => {
		onApply( {
			labels: rows.map( ( r ) => r.trim() ),
			datasets: series.map( ( d ) => ( {
				label: d.label.trim(),
				color: d.color,
				values: d.values.map( ( v ) => {
					const n = parseFloat( v );
					return v === '' || ! Number.isFinite( n ) ? null : n;
				} ),
			} ) ),
		} );
		onClose();
	};

	return (
		<Modal
			title={ __( 'Chart data', 'brigade-blocks-addons' ) }
			onRequestClose={ onClose }
			size="large"
			className="wpbb-chart-data"
		>
			{ oneSeries && series.length > 1 && (
				<Notice status="info" isDismissible={ false }>
					{ __(
						'Pie and doughnut charts show the first series only.',
						'brigade-blocks-addons'
					) }
				</Notice>
			) }
			<div className="wpbb-chart-data__scroll">
				<table className="wpbb-chart-data__table">
					<thead>
						<tr>
							<th scope="col">
								{ __( 'Label', 'brigade-blocks-addons' ) }
							</th>
							{ series.map( ( d, s ) => (
								<th scope="col" key={ s }>
									<div className="wpbb-chart-data__series">
										{ ! oneSeries && (
											<input
												type="color"
												value={ d.color || '#f26440' }
												onChange={ ( e ) =>
													setSeriesProp(
														s,
														'color',
														e.target.value
													)
												}
												aria-label={ __(
													'Series colour',
													'brigade-blocks-addons'
												) }
												className={
													d.color ? '' : 'is-auto'
												}
											/>
										) }
										<input
											type="text"
											value={ d.label }
											onChange={ ( e ) =>
												setSeriesProp(
													s,
													'label',
													e.target.value
												)
											}
											aria-label={ __(
												'Series name',
												'brigade-blocks-addons'
											) }
										/>
										{ d.color && (
											<Button
												size="small"
												variant="tertiary"
												onClick={ () =>
													setSeriesProp(
														s,
														'color',
														''
													)
												}
												label={ __(
													'Use palette colour',
													'brigade-blocks-addons'
												) }
												showTooltip
											>
												{ __(
													'Auto',
													'brigade-blocks-addons'
												) }
											</Button>
										) }
										{ series.length > 1 && (
											<Button
												size="small"
												icon="no-alt"
												label={ __(
													'Remove series',
													'brigade-blocks-addons'
												) }
												onClick={ () =>
													removeSeries( s )
												}
											/>
										) }
									</div>
								</th>
							) ) }
							<th
								scope="col"
								aria-label={ __(
									'Actions',
									'brigade-blocks-addons'
								) }
							/>
						</tr>
					</thead>
					<tbody>
						{ rows.map( ( label, i ) => (
							<tr key={ i }>
								<th scope="row">
									<input
										type="text"
										value={ label }
										onChange={ ( e ) =>
											setRows(
												rows.map( ( r, j ) =>
													j === i ? e.target.value : r
												)
											)
										}
										aria-label={ sprintf(
											/* translators: %d: row number */
											__(
												'Label of row %d',
												'brigade-blocks-addons'
											),
											i + 1
										) }
									/>
								</th>
								{ series.map( ( d, s ) => (
									<td key={ s }>
										<input
											type="number"
											step="any"
											value={ d.values[ i ] }
											onChange={ ( e ) =>
												setCell( s, i, e.target.value )
											}
											aria-label={ sprintf(
												/* translators: 1: series name, 2: row label */
												__(
													'%1$s, %2$s',
													'brigade-blocks-addons'
												),
												d.label,
												label
											) }
										/>
									</td>
								) ) }
								<td>
									{ rows.length > 1 && (
										<Button
											size="small"
											icon="no-alt"
											label={ __(
												'Remove row',
												'brigade-blocks-addons'
											) }
											onClick={ () => removeRow( i ) }
										/>
									) }
								</td>
							</tr>
						) ) }
					</tbody>
				</table>
			</div>
			<div className="wpbb-chart-data__actions">
				<Button
					variant="secondary"
					onClick={ addRow }
					disabled={ rows.length >= MAX_ROWS }
				>
					{ __( 'Add row', 'brigade-blocks-addons' ) }
				</Button>
				<Button
					variant="secondary"
					onClick={ addSeries }
					disabled={ series.length >= MAX_SERIES }
				>
					{ __( 'Add series', 'brigade-blocks-addons' ) }
				</Button>
			</div>
			<details className="wpbb-chart-data__paste">
				<summary>
					{ __(
						'Paste from a spreadsheet',
						'brigade-blocks-addons'
					) }
				</summary>
				<TextareaControl
					label={ __( 'Copied cells', 'brigade-blocks-addons' ) }
					help={ __(
						'Copy a table from Excel, Google Sheets or Numbers — first row: series names, first column: labels — or type comma-separated values. This replaces the data above.',
						'brigade-blocks-addons'
					) }
					value={ paste }
					onChange={ setPaste }
					rows={ 5 }
					__nextHasNoMarginBottom
				/>
				{ pasteError && (
					<Notice status="error" isDismissible={ false }>
						{ __(
							'Could not read that — include a header row and at least one data row.',
							'brigade-blocks-addons'
						) }
					</Notice>
				) }
				<Button
					variant="secondary"
					onClick={ importPaste }
					disabled={ ! paste.trim() }
				>
					{ __( 'Use pasted data', 'brigade-blocks-addons' ) }
				</Button>
			</details>
			<div className="wpbb-chart-data__footer">
				<Button variant="tertiary" onClick={ onClose }>
					{ __( 'Cancel', 'brigade-blocks-addons' ) }
				</Button>
				<Button variant="primary" onClick={ apply }>
					{ __( 'Apply', 'brigade-blocks-addons' ) }
				</Button>
			</div>
		</Modal>
	);
}
