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
import TermsControl from '../../../shared/terms-control';

/**
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps();
	const all = useSelect(
		( select ) => select( coreStore ).getTaxonomies( { per_page: -1 } ),
		[]
	);
	const taxonomies = ( all || [] ).filter(
		( t ) =>
			t.visibility?.publicly_queryable !== false &&
			t.visibility?.public !== false
	);
	const current = taxonomies.find( ( t ) => t.slug === a.taxonomy );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Terms', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Taxonomy', 'brigade-blocks-addons' ) }
						value={ a.taxonomy }
						options={ taxonomies.map( ( t ) => ( {
							label: t.name,
							value: t.slug,
						} ) ) }
						onChange={ ( taxonomy ) =>
							setAttributes( { taxonomy, include: [] } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ current && (
						<TermsControl
							taxonomy={ {
								slug: current.slug,
								name: __(
									'Only these terms (optional)',
									'brigade-blocks-addons'
								),
							} }
							value={ a.include }
							onChange={ set( 'include' ) }
						/>
					) }
					{ ! a.include.length && (
						<>
							{ current?.hierarchical && (
								<ToggleControl
									label={ __(
										'Top level only',
										'brigade-blocks-addons'
									) }
									checked={ a.parentOnly }
									onChange={ set( 'parentOnly' ) }
									__nextHasNoMarginBottom
								/>
							) }
							<SelectControl
								label={ __(
									'Order by',
									'brigade-blocks-addons'
								) }
								value={ a.orderBy }
								options={ [
									{
										label: __(
											'Name',
											'brigade-blocks-addons'
										),
										value: 'name',
									},
									{
										label: __(
											'Most used',
											'brigade-blocks-addons'
										),
										value: 'count',
									},
								] }
								onChange={ set( 'orderBy' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Maximum number',
									'brigade-blocks-addons'
								) }
								value={ a.number }
								min={ 1 }
								max={ 100 }
								onChange={ ( v ) =>
									setAttributes( { number: v ?? 20 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<ToggleControl
						label={ __(
							'Hide empty terms',
							'brigade-blocks-addons'
						) }
						checked={ a.hideEmpty }
						onChange={ set( 'hideEmpty' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Display', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Show as', 'brigade-blocks-addons' ) }
						value={ a.display }
						options={ [
							{
								label: __( 'Chips', 'brigade-blocks-addons' ),
								value: 'chips',
							},
							{
								label: __( 'List', 'brigade-blocks-addons' ),
								value: 'list',
							},
							{
								label: __(
									'Dropdown',
									'brigade-blocks-addons'
								),
								value: 'dropdown',
							},
						] }
						onChange={ set( 'display' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={ __(
							'Label (optional)',
							'brigade-blocks-addons'
						) }
						value={ a.label }
						onChange={ set( 'label' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Post counts', 'brigade-blocks-addons' ) }
						checked={ a.showCount }
						onChange={ set( 'showCount' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( '“All” link', 'brigade-blocks-addons' ) }
						help={ __(
							'Links to the blog page or the post type archive.',
							'brigade-blocks-addons'
						) }
						checked={ a.showAll }
						onChange={ set( 'showAll' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showAll && (
						<TextControl
							label={ __(
								'“All” text',
								'brigade-blocks-addons'
							) }
							placeholder={ __( 'All', 'brigade-blocks-addons' ) }
							value={ a.allLabel }
							onChange={ set( 'allLabel' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/taxonomy-filter"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
