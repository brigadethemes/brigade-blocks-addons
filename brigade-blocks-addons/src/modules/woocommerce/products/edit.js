import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	TextControl,
	Disabled,
	Notice,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import TermsControl from '../../../shared/terms-control';
import ProductPicker from '../../../shared/product-picker';
import CarouselPanel from '../../../shared/carousel-panel';
import { createPresets } from '../../../shared/presets';
import metadata from './block.json';

const SOURCES = [
	[ 'latest', __( 'Latest products', 'brigade-blocks-addons' ) ],
	[ 'featured', __( 'Featured products', 'brigade-blocks-addons' ) ],
	[ 'sale', __( 'On sale', 'brigade-blocks-addons' ) ],
	[ 'best-selling', __( 'Best selling', 'brigade-blocks-addons' ) ],
	[ 'top-rated', __( 'Top rated', 'brigade-blocks-addons' ) ],
	[ 'handpicked', __( 'Hand-picked products', 'brigade-blocks-addons' ) ],
	[ 'related', __( 'Related products', 'brigade-blocks-addons' ) ],
	[ 'upsells', __( 'Upsells of this product', 'brigade-blocks-addons' ) ],
	[ 'cross-sells', __( 'Cross-sells of the cart', 'brigade-blocks-addons' ) ],
].map( ( [ value, label ] ) => ( { value, label } ) );

const LAYOUTS = [
	[ 'grid', __( 'Grid', 'brigade-blocks-addons' ) ],
	[ 'list', __( 'List', 'brigade-blocks-addons' ) ],
	[ 'carousel', __( 'Carousel', 'brigade-blocks-addons' ) ],
	[ 'slider', __( 'Slider (one at a time)', 'brigade-blocks-addons' ) ],
].map( ( [ value, label ] ) => ( { value, label } ) );

/**
 * One Products block with four layouts instead of separate Product Grid / List /
 * Carousel / Slider blocks; each layout brings its own starting values.
 */
const presetChanges = createPresets(
	{
		layout: {
			list: { showExcerpt: true },
			carousel: { perPage: 12 },
			slider: {
				perPage: 5,
				imageRatio: '4/3',
				showExcerpt: true,
				cardStyle: 'plain',
			},
		},
	},
	metadata
);

const TAXONOMIES = {
	cat: {
		slug: 'product_cat',
		name: __( 'Categories', 'brigade-blocks-addons' ),
	},
	tag: { slug: 'product_tag', name: __( 'Tags', 'brigade-blocks-addons' ) },
};

export default function Edit( { attributes: a, setAttributes, context } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const idSource = [
		'handpicked',
		'related',
		'upsells',
		'cross-sells',
	].includes( a.source );
	const hasColumns = ! [ 'list', 'slider' ].includes( a.layout );
	const slides = [ 'carousel', 'slider' ].includes( a.layout );
	const blockProps = useBlockProps( { className: 'wpbb-products-editor' } );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Products', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Show', 'brigade-blocks-addons' ) }
						value={ a.source }
						options={ SOURCES }
						onChange={ set( 'source' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ [ 'related', 'upsells' ].includes( a.source ) && (
						<Notice status="info" isDismissible={ false }>
							{ __(
								'Uses the product being viewed — place this block in the single product template or on a product.',
								'brigade-blocks-addons'
							) }
						</Notice>
					) }
					{ a.source === 'cross-sells' && (
						<Notice status="info" isDismissible={ false }>
							{ __(
								'Shows the cross-sells of the products in the visitor’s cart — ideal on the cart page.',
								'brigade-blocks-addons'
							) }
						</Notice>
					) }
					{ a.source === 'handpicked' && (
						<ProductPicker
							label={ __( 'Products', 'brigade-blocks-addons' ) }
							value={ a.include }
							onChange={ set( 'include' ) }
						/>
					) }
					{ ! idSource && (
						<>
							<TermsControl
								taxonomy={ TAXONOMIES.cat }
								value={ a.categories }
								onChange={ set( 'categories' ) }
							/>
							<TermsControl
								taxonomy={ TAXONOMIES.tag }
								value={ a.tags }
								onChange={ set( 'tags' ) }
							/>
						</>
					) }
					<RangeControl
						label={ __(
							'Number of products',
							'brigade-blocks-addons'
						) }
						value={ a.perPage }
						min={ 1 }
						max={ 24 }
						onChange={ ( v ) =>
							setAttributes( { perPage: v ?? 8 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ ! [ 'best-selling', 'top-rated', 'handpicked' ].includes(
						a.source
					) && (
						<>
							<SelectControl
								label={ __(
									'Order by',
									'brigade-blocks-addons'
								) }
								value={ a.orderBy }
								options={ [
									[
										'date',
										__( 'Newest', 'brigade-blocks-addons' ),
									],
									[
										'title',
										__( 'Name', 'brigade-blocks-addons' ),
									],
									[
										'price',
										__( 'Price', 'brigade-blocks-addons' ),
									],
									[
										'popularity',
										__(
											'Popularity (sales)',
											'brigade-blocks-addons'
										),
									],
									[
										'rating',
										__(
											'Average rating',
											'brigade-blocks-addons'
										),
									],
									[
										'menu_order',
										__(
											'Custom order (menu order)',
											'brigade-blocks-addons'
										),
									],
									[
										'rand',
										__( 'Random', 'brigade-blocks-addons' ),
									],
								].map( ( [ value, label ] ) => ( {
									value,
									label,
								} ) ) }
								onChange={ set( 'orderBy' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							{ [
								'date',
								'title',
								'price',
								'menu_order',
							].includes( a.orderBy ) && (
								<SelectControl
									label={ __(
										'Direction',
										'brigade-blocks-addons'
									) }
									value={ a.order }
									options={ [
										{
											label: __(
												'Descending',
												'brigade-blocks-addons'
											),
											value: 'desc',
										},
										{
											label: __(
												'Ascending',
												'brigade-blocks-addons'
											),
											value: 'asc',
										},
									] }
									onChange={ set( 'order' ) }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
							) }
						</>
					) }
					<ToggleControl
						label={ __(
							'Hide out-of-stock products',
							'brigade-blocks-addons'
						) }
						checked={ a.hideOutOfStock }
						onChange={ set( 'hideOutOfStock' ) }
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
						options={ LAYOUTS }
						onChange={ ( value ) =>
							setAttributes( presetChanges( a, 'layout', value ) )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ hasColumns && (
						<>
							<RangeControl
								label={ __(
									'Columns (desktop)',
									'brigade-blocks-addons'
								) }
								value={ a.columns }
								min={ 1 }
								max={ 6 }
								onChange={ ( v ) =>
									setAttributes( { columns: v ?? 4 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Columns (tablet)',
									'brigade-blocks-addons'
								) }
								value={ a.columnsTablet }
								min={ 1 }
								max={ 4 }
								onChange={ ( v ) =>
									setAttributes( { columnsTablet: v ?? 3 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Columns (mobile)',
									'brigade-blocks-addons'
								) }
								value={ a.columnsMobile }
								min={ 1 }
								max={ 2 }
								onChange={ ( v ) =>
									setAttributes( { columnsMobile: v ?? 2 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<SelectControl
						label={ __( 'Card style', 'brigade-blocks-addons' ) }
						value={ a.cardStyle }
						options={ [
							{
								label: __( 'Card', 'brigade-blocks-addons' ),
								value: 'card',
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
							{
								label: __(
									'Original',
									'brigade-blocks-addons'
								),
								value: 'auto',
							},
						] }
						onChange={ set( 'imageRatio' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Card content', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					{ [
						[ 'showImage', __( 'Image', 'brigade-blocks-addons' ) ],
						[
							'hoverImage',
							__(
								'Second image on hover',
								'brigade-blocks-addons'
							),
						],
						[
							'showBadge',
							__(
								'Sale / sold-out badge',
								'brigade-blocks-addons'
							),
						],
						[
							'showCategory',
							__( 'Category', 'brigade-blocks-addons' ),
						],
						[
							'showRating',
							__( 'Rating', 'brigade-blocks-addons' ),
						],
						[ 'showPrice', __( 'Price', 'brigade-blocks-addons' ) ],
						[
							'showButton',
							__( 'Add to cart button', 'brigade-blocks-addons' ),
						],
						[
							'showExcerpt',
							__( 'Short description', 'brigade-blocks-addons' ),
						],
					].map( ( [ key, label ] ) =>
						key === 'hoverImage' && ! a.showImage ? null : (
							<ToggleControl
								key={ key }
								label={ label }
								checked={ a[ key ] }
								onChange={ set( key ) }
								__nextHasNoMarginBottom
							/>
						)
					) }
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
					<TextControl
						label={ __(
							'Message when empty (editor only)',
							'brigade-blocks-addons'
						) }
						value={ a.emptyMessage }
						onChange={ set( 'emptyMessage' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>

				{ slides && (
					<CarouselPanel
						attributes={ a }
						setAttributes={ setAttributes }
					/>
				) }
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/products"
						attributes={ a }
						urlQueryArgs={
							context.postId
								? { post_id: context.postId }
								: undefined
						}
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
