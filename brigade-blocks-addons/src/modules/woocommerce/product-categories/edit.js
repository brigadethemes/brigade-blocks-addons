import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import TermsControl from '../../../shared/terms-control';
import CarouselPanel from '../../../shared/carousel-panel';

const CATEGORY = {
	slug: 'product_cat',
	name: __( 'Only these categories', 'brigade-blocks-addons' ),
};

export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( { className: 'wpbb-products-editor' } );
	const picked = a.categories.length > 0;

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Categories', 'brigade-blocks-addons' ) }
				>
					<TermsControl
						taxonomy={ CATEGORY }
						value={ a.categories }
						onChange={ set( 'categories' ) }
					/>
					{ ! picked && (
						<>
							<ToggleControl
								label={ __(
									'Top-level categories only',
									'brigade-blocks-addons'
								) }
								checked={ a.parentOnly }
								onChange={ set( 'parentOnly' ) }
								__nextHasNoMarginBottom
							/>
							<SelectControl
								label={ __(
									'Order by',
									'brigade-blocks-addons'
								) }
								value={ a.orderBy }
								options={ [
									{
										label: __(
											'Custom order (as sorted in WooCommerce)',
											'brigade-blocks-addons'
										),
										value: 'menu_order',
									},
									{
										label: __(
											'Name',
											'brigade-blocks-addons'
										),
										value: 'name',
									},
									{
										label: __(
											'Most products',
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
									'Number of categories',
									'brigade-blocks-addons'
								) }
								value={ a.number }
								min={ 1 }
								max={ 24 }
								onChange={ ( v ) =>
									setAttributes( { number: v ?? 6 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<ToggleControl
						label={ __(
							'Hide empty categories',
							'brigade-blocks-addons'
						) }
						checked={ a.hideEmpty }
						onChange={ set( 'hideEmpty' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Layout', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ a.layout }
						options={ [
							{
								label: __( 'Grid', 'brigade-blocks-addons' ),
								value: 'grid',
							},
							{
								label: __(
									'Carousel',
									'brigade-blocks-addons'
								),
								value: 'carousel',
							},
						] }
						onChange={ set( 'layout' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ a.cardStyle }
						options={ [
							{
								label: __(
									'Text over image',
									'brigade-blocks-addons'
								),
								value: 'overlay',
							},
							{
								label: __(
									'Card (text below image)',
									'brigade-blocks-addons'
								),
								value: 'card',
							},
						] }
						onChange={ set( 'cardStyle' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ [
						[
							'columns',
							__( 'Columns (desktop)', 'brigade-blocks-addons' ),
							6,
							3,
						],
						[
							'columnsTablet',
							__( 'Columns (tablet)', 'brigade-blocks-addons' ),
							4,
							3,
						],
						[
							'columnsMobile',
							__( 'Columns (mobile)', 'brigade-blocks-addons' ),
							2,
							2,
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
						label={ __( 'Image ratio', 'brigade-blocks-addons' ) }
						value={ a.imageRatio }
						options={ [
							{ label: '1:1', value: '1/1' },
							{
								label: __(
									'3:4 (portrait)',
									'brigade-blocks-addons'
								),
								value: '3/4',
							},
							{ label: '4:3', value: '4/3' },
							{ label: '16:9', value: '16/9' },
						] }
						onChange={ set( 'imageRatio' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Product count', 'brigade-blocks-addons' ) }
						checked={ a.showCount }
						onChange={ set( 'showCount' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Description', 'brigade-blocks-addons' ) }
						checked={ a.showDescription }
						onChange={ set( 'showDescription' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Title tag', 'brigade-blocks-addons' ) }
						value={ a.titleTag }
						options={ [ 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ].map(
							( t ) => ( {
								label: t.toUpperCase(),
								value: t,
							} )
						) }
						onChange={ set( 'titleTag' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				{ a.layout === 'carousel' && (
					<CarouselPanel
						attributes={ a }
						setAttributes={ setAttributes }
					/>
				) }
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/product-categories"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
