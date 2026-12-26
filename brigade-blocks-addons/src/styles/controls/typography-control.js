/**
 * Style & Layout Engine — Typography control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import { useSettings, LineHeightControl } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	FontSizePicker,
	__experimentalGrid as Grid,
} from '@wordpress/components';
import { UNITS, Title, Toggle, Unit, PanelFooter } from './shared';

function flattenPresets( value ) {
	if ( Array.isArray( value ) ) {
		return value;
	}
	if ( value && typeof value === 'object' ) {
		return [
			...( value.custom || [] ),
			...( value.theme || [] ),
			...( value.default || [] ),
		];
	}
	return [];
}

export function TypographyPanel( { c } ) {
	const [ fontSizes, fontFamilies ] = useSettings(
		'typography.fontSizes',
		'typography.fontFamilies'
	);
	const sizes = flattenPresets( fontSizes );
	const families = flattenPresets( fontFamilies );
	const normal = c.state === 'normal';
	const props = [
		'fontFamily',
		'fontSize',
		'fontWeight',
		'fontStyle',
		'lineHeight',
		'letterSpacing',
		'textTransform',
		'textDecoration',
		'textAlign',
	];

	return (
		<PanelBody
			title={
				<Title device={ c.device } responsive={ normal }>
					{ __( 'Typography', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen={ false }
		>
			{ normal && (
				<>
					<SelectControl
						label={ __( 'Font family', 'brigade-blocks-addons' ) }
						value={ c.get( 'fontFamily' ) ?? '' }
						options={ [
							{
								label: __( 'Default', 'brigade-blocks-addons' ),
								value: '',
							},
							{
								label: 'Urbanist (Dinox)',
								value: 'var(--wpbb-font-family)',
							},
							...families.map( ( f ) => ( {
								label: f.name || f.slug,
								value: `var(--wp--preset--font-family--${ f.slug })`,
							} ) ),
						] }
						onChange={ ( v ) => c.set( 'fontFamily', v ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<FontSizePicker
						fontSizes={ sizes }
						value={ c.get( 'fontSize' ) }
						onChange={ ( v ) => c.set( 'fontSize', v ) }
						withReset
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Grid columns={ 2 }>
						<SelectControl
							label={ __( 'Weight', 'brigade-blocks-addons' ) }
							value={ c.get( 'fontWeight' ) ?? '' }
							options={ [
								{
									label: __(
										'Default',
										'brigade-blocks-addons'
									),
									value: '',
								},
								...[
									100, 200, 300, 400, 500, 600, 700, 800, 900,
								].map( ( w ) => ( {
									label: String( w ),
									value: String( w ),
								} ) ),
							] }
							onChange={ ( v ) => c.set( 'fontWeight', v ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<SelectControl
							label={ __( 'Style', 'brigade-blocks-addons' ) }
							value={ c.get( 'fontStyle' ) ?? '' }
							options={ [
								{
									label: __(
										'Default',
										'brigade-blocks-addons'
									),
									value: '',
								},
								{
									label: __(
										'Normal',
										'brigade-blocks-addons'
									),
									value: 'normal',
								},
								{
									label: __(
										'Italic',
										'brigade-blocks-addons'
									),
									value: 'italic',
								},
							] }
							onChange={ ( v ) => c.set( 'fontStyle', v ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<LineHeightControl
							value={ c.get( 'lineHeight' ) ?? '' }
							onChange={ ( v ) => c.set( 'lineHeight', v ) }
							__nextHasNoMarginBottom
							__unstableInputWidth="100%"
						/>
						<Unit
							c={ c }
							prop="letterSpacing"
							label={ __(
								'Letter spacing',
								'brigade-blocks-addons'
							) }
							units={ UNITS.filter( ( u ) =>
								[ 'px', 'em', 'rem' ].includes( u.value )
							) }
						/>
					</Grid>
					<Toggle
						label={ __( 'Letter case', 'brigade-blocks-addons' ) }
						value={ c.get( 'textTransform' ) }
						options={ [
							{ value: 'none', label: '—' },
							{ value: 'uppercase', label: 'AB' },
							{ value: 'lowercase', label: 'ab' },
							{ value: 'capitalize', label: 'Ab' },
						] }
						onChange={ ( v ) => c.set( 'textTransform', v ) }
					/>
					<Toggle
						label={ __( 'Alignment', 'brigade-blocks-addons' ) }
						value={ c.get( 'textAlign' ) }
						options={ [
							{
								value: 'left',
								label: __( 'Left', 'brigade-blocks-addons' ),
							},
							{
								value: 'center',
								label: __( 'Center', 'brigade-blocks-addons' ),
							},
							{
								value: 'right',
								label: __( 'Right', 'brigade-blocks-addons' ),
							},
							{
								value: 'justify',
								label: __( 'Justify', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( v ) => c.set( 'textAlign', v ) }
					/>
				</>
			) }
			<Toggle
				label={ __( 'Decoration', 'brigade-blocks-addons' ) }
				value={ c.get( 'textDecoration' ) }
				options={ [
					{ value: 'none', label: '—' },
					{
						value: 'underline',
						label: __( 'Underline', 'brigade-blocks-addons' ),
					},
					{
						value: 'line-through',
						label: __( 'Strike', 'brigade-blocks-addons' ),
					},
				] }
				onChange={ ( v ) => c.set( 'textDecoration', v ) }
			/>
			<PanelFooter onReset={ () => c.reset( props ) } />
		</PanelBody>
	);
}
