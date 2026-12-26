/**
 * Style & Layout Engine — Layout control (flex / grid container settings).
 * Receives the style context `c` (see ../inspector.js).
 *
 * The layout type comes from `c.layout` when the block stores it as an attribute
 * (`supports.wpbbStyle.root.layoutAttribute`, e.g. the Container), otherwise from the
 * responsive `display` style value.
 */
import { __ } from '@wordpress/i18n';
import { PanelBody, SelectControl, RangeControl } from '@wordpress/components';
import { Title, Toggle, LinkedLength, PanelFooter, opts } from './shared';

const JUSTIFY = () =>
	opts( [
		[ '', __( 'Default', 'brigade-blocks-addons' ) ],
		[ 'flex-start', __( 'Start', 'brigade-blocks-addons' ) ],
		[ 'center', __( 'Center', 'brigade-blocks-addons' ) ],
		[ 'flex-end', __( 'End', 'brigade-blocks-addons' ) ],
		[ 'space-between', __( 'Space between', 'brigade-blocks-addons' ) ],
		[ 'space-around', __( 'Space around', 'brigade-blocks-addons' ) ],
		[ 'space-evenly', __( 'Space evenly', 'brigade-blocks-addons' ) ],
	] );

const ALIGN = () =>
	opts( [
		[ '', __( 'Default', 'brigade-blocks-addons' ) ],
		[ 'flex-start', __( 'Start', 'brigade-blocks-addons' ) ],
		[ 'center', __( 'Center', 'brigade-blocks-addons' ) ],
		[ 'flex-end', __( 'End', 'brigade-blocks-addons' ) ],
		[ 'stretch', __( 'Stretch', 'brigade-blocks-addons' ) ],
		[ 'baseline', __( 'Baseline', 'brigade-blocks-addons' ) ],
	] );

const CONTENT = () =>
	opts( [
		[ '', __( 'Default', 'brigade-blocks-addons' ) ],
		[ 'flex-start', __( 'Start', 'brigade-blocks-addons' ) ],
		[ 'center', __( 'Center', 'brigade-blocks-addons' ) ],
		[ 'flex-end', __( 'End', 'brigade-blocks-addons' ) ],
		[ 'space-between', __( 'Space between', 'brigade-blocks-addons' ) ],
		[ 'space-around', __( 'Space around', 'brigade-blocks-addons' ) ],
		[ 'space-evenly', __( 'Space evenly', 'brigade-blocks-addons' ) ],
		[ 'stretch', __( 'Stretch', 'brigade-blocks-addons' ) ],
	] );

function Select( { c, prop, label, options, help } ) {
	return (
		<SelectControl
			label={ label }
			help={ help }
			value={ c.get( prop ) ?? '' }
			options={ options.map( ( o ) =>
				o.value === '' && c.inherited( prop )
					? {
							...o,
							label: `${ o.label } (${
								options.find(
									( x ) => x.value === c.inherited( prop )
								)?.label
							})`,
					  }
					: o
			) }
			onChange={ ( v ) => c.set( prop, v || undefined ) }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);
}

export function LayoutPanel( { c } ) {
	const byAttribute = !! c.layout;
	// On tablet/mobile a block with an attribute-based type may switch layout for that
	// screen size through the responsive `display` value.
	const deviceType = c.get( 'display' ) ?? c.inherited( 'display' );
	const type = byAttribute
		? ( c.device !== 'desktop' && deviceType ) || c.layout.type
		: deviceType;
	const flex = type === 'flex';
	const grid = type === 'grid';
	const wraps =
		flex &&
		[ 'wrap', 'wrap-reverse' ].includes(
			c.get( 'flexWrap' ) ?? c.inherited( 'flexWrap' )
		);

	return (
		<PanelBody
			title={
				<Title device={ c.device } responsive>
					{ __( 'Layout', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen
		>
			{ byAttribute ? (
				<Toggle
					label={ __( 'Layout type', 'brigade-blocks-addons' ) }
					value={ c.layout.type }
					options={ opts( [
						[ 'flex', __( 'Flex', 'brigade-blocks-addons' ) ],
						[ 'grid', __( 'Grid', 'brigade-blocks-addons' ) ],
					] ) }
					onChange={ ( v ) => c.layout.setType( v ) }
				/>
			) : (
				<Toggle
					label={ __( 'Arrange content', 'brigade-blocks-addons' ) }
					value={ c.get( 'display' ) }
					options={ opts( [
						[ 'block', __( 'Stack', 'brigade-blocks-addons' ) ],
						[ 'flex', __( 'Flex', 'brigade-blocks-addons' ) ],
						[ 'grid', __( 'Grid', 'brigade-blocks-addons' ) ],
					] ) }
					onChange={ ( v ) => c.set( 'display', v ) }
				/>
			) }
			{ byAttribute && ! type && (
				<p className="wpbb-sc-help">
					{ __(
						'Blocks stack in normal document flow. Choose Flex or Grid to arrange them.',
						'brigade-blocks-addons'
					) }
				</p>
			) }
			{ byAttribute && c.layout.type && c.device !== 'desktop' && (
				<SelectControl
					label={ __(
						'Layout on this device',
						'brigade-blocks-addons'
					) }
					value={ c.get( 'display' ) ?? '' }
					options={ opts( [
						[
							'',
							__(
								'Same as larger screens',
								'brigade-blocks-addons'
							),
						],
						[ 'flex', __( 'Flex', 'brigade-blocks-addons' ) ],
						[ 'grid', __( 'Grid', 'brigade-blocks-addons' ) ],
					] ) }
					help={ __(
						'To stack items on this device, keep Flex and set Direction to Column.',
						'brigade-blocks-addons'
					) }
					onChange={ ( v ) => c.set( 'display', v || undefined ) }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			) }

			{ flex && (
				<>
					<Select
						c={ c }
						prop="flexDirection"
						label={ __( 'Direction', 'brigade-blocks-addons' ) }
						options={ opts( [
							[ '', __( 'Default', 'brigade-blocks-addons' ) ],
							[ 'row', __( 'Row', 'brigade-blocks-addons' ) ],
							[
								'column',
								__( 'Column', 'brigade-blocks-addons' ),
							],
							[
								'row-reverse',
								__( 'Row reverse', 'brigade-blocks-addons' ),
							],
							[
								'column-reverse',
								__( 'Column reverse', 'brigade-blocks-addons' ),
							],
						] ) }
					/>
					<Select
						c={ c }
						prop="flexWrap"
						label={ __( 'Wrap', 'brigade-blocks-addons' ) }
						options={ opts( [
							[ '', __( 'Default', 'brigade-blocks-addons' ) ],
							[
								'nowrap',
								__( 'No wrap', 'brigade-blocks-addons' ),
							],
							[ 'wrap', __( 'Wrap', 'brigade-blocks-addons' ) ],
							[
								'wrap-reverse',
								__( 'Wrap reverse', 'brigade-blocks-addons' ),
							],
						] ) }
					/>
				</>
			) }
			{ grid && (
				<RangeControl
					label={ __( 'Columns', 'brigade-blocks-addons' ) }
					value={
						c.get( 'gridColumns' ) !== undefined
							? Number( c.get( 'gridColumns' ) )
							: undefined
					}
					placeholder={ c.inherited( 'gridColumns' ) }
					min={ 1 }
					max={ 12 }
					allowReset
					onChange={ ( v ) => c.set( 'gridColumns', v ) }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			) }
			{ ( flex || grid ) && (
				<>
					<Select
						c={ c }
						prop="justifyContent"
						label={ __(
							'Justify content',
							'brigade-blocks-addons'
						) }
						options={ JUSTIFY() }
					/>
					<Select
						c={ c }
						prop="alignItems"
						label={ __( 'Align items', 'brigade-blocks-addons' ) }
						options={ ALIGN() }
					/>
					{ ( wraps || grid ) && (
						<Select
							c={ c }
							prop="alignContent"
							label={ __(
								'Align content',
								'brigade-blocks-addons'
							) }
							help={ __(
								'Distributes the lines when items wrap onto several rows.',
								'brigade-blocks-addons'
							) }
							options={ CONTENT() }
						/>
					) }
					<LinkedLength
						c={ c }
						label={ __( 'Gap', 'brigade-blocks-addons' ) }
						prop="gap"
						a="rowGap"
						b="columnGap"
					/>
				</>
			) }
			<PanelFooter
				onReset={ () =>
					c.reset( [
						'display',
						'flexDirection',
						'flexWrap',
						'justifyContent',
						'alignItems',
						'alignContent',
						'gap',
						'rowGap',
						'columnGap',
						'gridColumns',
					] )
				}
			/>
		</PanelBody>
	);
}
