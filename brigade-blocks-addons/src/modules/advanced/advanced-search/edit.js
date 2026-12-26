import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	RangeControl,
	Disabled,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import ServerSideRender from '@wordpress/server-side-render';
import CheckboxGroup from '../../../shared/checkbox-group';

/**
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const toggleIn = ( key, item, max ) => {
		const has = a[ key ].includes( item );
		const next = has
			? a[ key ].filter( ( x ) => x !== item )
			: [ ...a[ key ], item ];
		setAttributes( { [ key ]: max ? next.slice( 0, max ) : next } );
	};
	const blockProps = useBlockProps();
	const postTypes = ( window.wpbbAdvanced?.postTypes || [] ).filter(
		( t ) => t.value !== 'attachment'
	);
	const allTaxonomies = useSelect(
		( select ) => select( coreStore ).getTaxonomies( { per_page: -1 } ),
		[]
	);
	const taxonomies = ( allTaxonomies || [] ).filter(
		( t ) => t.visibility?.public !== false
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Search', 'brigade-blocks-addons' ) }>
					<CheckboxGroup
						label={ __( 'Search in', 'brigade-blocks-addons' ) }
						help={ __(
							'None checked searches everything visitors can search.',
							'brigade-blocks-addons'
						) }
						options={ postTypes }
						isChecked={ ( type ) => a.postTypes.includes( type ) }
						onToggle={ ( type ) => toggleIn( 'postTypes', type ) }
					/>
					<ToggleControl
						label={ __(
							'Let visitors pick the content type',
							'brigade-blocks-addons'
						) }
						checked={ a.showTypeSelect }
						onChange={ set( 'showTypeSelect' ) }
						__nextHasNoMarginBottom
					/>
					<CheckboxGroup
						label={ __(
							'Filter dropdowns (up to 3)',
							'brigade-blocks-addons'
						) }
						options={ taxonomies.map( ( t ) => ( {
							value: t.slug,
							label: t.name,
							disabled:
								! a.taxonomies.includes( t.slug ) &&
								a.taxonomies.length >= 3,
						} ) ) }
						isChecked={ ( slug ) => a.taxonomies.includes( slug ) }
						onToggle={ ( slug ) =>
							toggleIn( 'taxonomies', slug, 3 )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Live results', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __(
							'Show results while typing',
							'brigade-blocks-addons'
						) }
						checked={ a.live }
						onChange={ set( 'live' ) }
						__nextHasNoMarginBottom
					/>
					{ a.live && (
						<>
							<RangeControl
								label={ __(
									'Number of results',
									'brigade-blocks-addons'
								) }
								value={ a.liveCount }
								min={ 1 }
								max={ 10 }
								onChange={ ( v ) =>
									setAttributes( { liveCount: v ?? 6 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<ToggleControl
								label={ __(
									'Thumbnails',
									'brigade-blocks-addons'
								) }
								checked={ a.showImages }
								onChange={ set( 'showImages' ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
				</PanelBody>
				<PanelBody
					title={ __( 'Appearance', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<TextControl
						label={ __( 'Placeholder', 'brigade-blocks-addons' ) }
						placeholder={ __( 'Search…', 'brigade-blocks-addons' ) }
						value={ a.placeholder }
						onChange={ set( 'placeholder' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Button', 'brigade-blocks-addons' ) }
						value={ a.buttonStyle }
						options={ [
							{
								label: __( 'Icon', 'brigade-blocks-addons' ),
								value: 'icon',
							},
							{
								label: __( 'Text', 'brigade-blocks-addons' ),
								value: 'text',
							},
						] }
						onChange={ set( 'buttonStyle' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={
							a.buttonStyle === 'icon'
								? __(
										'Button label (for screen readers)',
										'brigade-blocks-addons'
								  )
								: __( 'Button text', 'brigade-blocks-addons' )
						}
						placeholder={ __( 'Search', 'brigade-blocks-addons' ) }
						value={ a.buttonText }
						onChange={ set( 'buttonText' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Shape', 'brigade-blocks-addons' ) }
						value={ a.shape }
						options={ [
							{
								label: __( 'Rounded', 'brigade-blocks-addons' ),
								value: 'rounded',
							},
							{
								label: __( 'Pill', 'brigade-blocks-addons' ),
								value: 'pill',
							},
							{
								label: __( 'Square', 'brigade-blocks-addons' ),
								value: 'square',
							},
						] }
						onChange={ set( 'shape' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/advanced-search"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
