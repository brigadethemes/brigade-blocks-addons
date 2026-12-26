import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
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
import Segmented from '../../../shared/segmented';
import { ASPECT_RATIOS } from '../../../shared/media';
import TermsControl from '../../../shared/terms-control';
import metadata from './block.json';
import { createPresets } from '../../../shared/presets';

// One empty list for every render, so a component is not redrawn while data loads.
const NONE = [];

/**
 * Sensible starting values for each layout and source, applied when the choice
 * changes. They replace the separate "Post Grid / Post Slider / …" inserter items:
 * one Posts block, and the Layout and Source settings do the rest.
 */
const PRESETS = {
	layout: {
		list: { columns: 1, columnsTablet: 1 },
		masonry: { imageRatio: 'auto' },
		carousel: { perPage: 9 },
		slider: {
			perPage: 5,
			columns: 1,
			columnsTablet: 1,
			cardStyle: 'overlay',
			imageRatio: '16/9',
			imageSize: 'large',
			autoplay: true,
		},
	},
	source: {
		recent: {
			layout: 'list',
			cardStyle: 'compact',
			perPage: 5,
			columns: 1,
			columnsTablet: 1,
		},
		related: { perPage: 3, columns: 3 },
	},
};

const presetChanges = createPresets( PRESETS, metadata );

const LAYOUTS = [
	{ label: __( 'Grid', 'brigade-blocks-addons' ), value: 'grid' },
	{ label: __( 'List', 'brigade-blocks-addons' ), value: 'list' },
	{ label: __( 'Masonry', 'brigade-blocks-addons' ), value: 'masonry' },
	{ label: __( 'Carousel', 'brigade-blocks-addons' ), value: 'carousel' },
	{
		label: __( 'Slider (one at a time)', 'brigade-blocks-addons' ),
		value: 'slider',
	},
];

export default function Edit( { attributes, setAttributes, context } ) {
	const a = attributes;
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const isSlide = a.layout === 'carousel' || a.layout === 'slider';
	const hasColumns = a.layout !== 'list' && a.layout !== 'slider';

	const { allTypes, allTaxonomies, imageSizes } = useSelect(
		( select ) => {
			const core = select( coreStore );
			return {
				allTypes: core.getPostTypes( { per_page: -1 } ),
				allTaxonomies: core.getTaxonomies( {
					type: a.postType,
					per_page: -1,
				} ),
				imageSizes:
					select( 'core/block-editor' ).getSettings().imageSizes ||
					NONE,
			};
		},
		[ a.postType ]
	);
	const postTypes = ( allTypes || NONE ).filter(
		( type ) => type.viewable && type.slug !== 'attachment'
	);
	const taxonomies = ( allTaxonomies || NONE ).filter(
		( tax ) =>
			tax.visibility?.publicly_queryable !== false &&
			tax.visibility?.show_ui !== false
	);

	const termsFor = ( slug ) =>
		( a.taxQuery.find( ( c ) => c.taxonomy === slug ) || {} ).terms || [];
	const setTerms = ( slug, ids ) => {
		const rest = a.taxQuery.filter( ( c ) => c.taxonomy !== slug );
		setAttributes( {
			taxQuery: ids.length
				? [ ...rest, { taxonomy: slug, terms: ids } ]
				: rest,
		} );
	};

	const blockProps = useBlockProps( { className: 'wpbb-posts-editor' } );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Query', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Source', 'brigade-blocks-addons' ) }
						value={ a.source }
						options={ [
							{
								label: __(
									'Custom query',
									'brigade-blocks-addons'
								),
								value: 'query',
							},
							{
								label: __(
									'Most recent',
									'brigade-blocks-addons'
								),
								value: 'recent',
							},
							{
								label: __(
									'Related to the current post',
									'brigade-blocks-addons'
								),
								value: 'related',
							},
						] }
						onChange={ ( value ) =>
							setAttributes( presetChanges( a, 'source', value ) )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.source === 'related' && (
						<Notice status="info" isDismissible={ false }>
							{ __(
								'Shows posts sharing a category or tag with the post being viewed. Place it in a single-post template or inside a post.',
								'brigade-blocks-addons'
							) }
						</Notice>
					) }
					{ a.source !== 'related' && (
						<SelectControl
							label={ __( 'Post type', 'brigade-blocks-addons' ) }
							value={ a.postType }
							options={ postTypes.map( ( type ) => ( {
								label: type.labels?.singular_name || type.name,
								value: type.slug,
							} ) ) }
							onChange={ ( value ) =>
								setAttributes( {
									postType: value,
									taxQuery: [],
									filterTaxonomy: '',
								} )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					{ a.source === 'query' &&
						taxonomies.map( ( tax ) => (
							<TermsControl
								key={ tax.slug }
								taxonomy={ tax }
								value={ termsFor( tax.slug ) }
								onChange={ ( ids ) =>
									setTerms( tax.slug, ids )
								}
							/>
						) ) }
					<RangeControl
						label={ __(
							'Number of posts',
							'brigade-blocks-addons'
						) }
						value={ a.perPage }
						min={ 1 }
						max={ 24 }
						onChange={ ( v ) =>
							setAttributes( { perPage: v || 6 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.source === 'query' && (
						<>
							<SelectControl
								label={ __(
									'Order by',
									'brigade-blocks-addons'
								) }
								value={ a.orderBy }
								options={ [
									{
										label: __(
											'Publish date',
											'brigade-blocks-addons'
										),
										value: 'date',
									},
									{
										label: __(
											'Last modified',
											'brigade-blocks-addons'
										),
										value: 'modified',
									},
									{
										label: __(
											'Title',
											'brigade-blocks-addons'
										),
										value: 'title',
									},
									{
										label: __(
											'Most comments',
											'brigade-blocks-addons'
										),
										value: 'comment_count',
									},
									{
										label: __(
											'Menu order',
											'brigade-blocks-addons'
										),
										value: 'menu_order',
									},
									{
										label: __(
											'Random',
											'brigade-blocks-addons'
										),
										value: 'rand',
									},
								] }
								onChange={ set( 'orderBy' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<Segmented
								label={ __( 'Order', 'brigade-blocks-addons' ) }
								value={ a.order }
								options={ [
									{
										value: 'desc',
										label: __(
											'Newest / Z–A',
											'brigade-blocks-addons'
										),
									},
									{
										value: 'asc',
										label: __(
											'Oldest / A–Z',
											'brigade-blocks-addons'
										),
									},
								] }
								onChange={ set( 'order' ) }
							/>
							<RangeControl
								label={ __(
									'Skip first (offset)',
									'brigade-blocks-addons'
								) }
								value={ a.offset }
								min={ 0 }
								max={ 20 }
								onChange={ ( v ) =>
									setAttributes( { offset: v || 0 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					{ a.source !== 'related' && (
						<ToggleControl
							label={ __(
								'Exclude the current post',
								'brigade-blocks-addons'
							) }
							checked={ a.excludeCurrent }
							onChange={ set( 'excludeCurrent' ) }
							__nextHasNoMarginBottom
						/>
					) }
				</PanelBody>

				<PanelBody title={ __( 'Layout', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ a.layout }
						options={ LAYOUTS }
						onChange={ ( value ) =>
							setAttributes( {
								...presetChanges( a, 'layout', value ),
								// Carousels show a fixed set: no load more, no filter bar.
								...( value === 'carousel' || value === 'slider'
									? { pagination: 'none', filterTaxonomy: '' }
									: {} ),
							} )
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
									setAttributes( { columns: v || 3 } )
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
									setAttributes( { columnsTablet: v || 2 } )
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
									setAttributes( { columnsMobile: v || 1 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					{ a.layout !== 'slider' && (
						<SelectControl
							label={ __(
								'Card style',
								'brigade-blocks-addons'
							) }
							value={ a.cardStyle }
							options={ [
								{
									label: __(
										'Card (bordered)',
										'brigade-blocks-addons'
									),
									value: 'card',
								},
								{
									label: __(
										'Plain',
										'brigade-blocks-addons'
									),
									value: 'plain',
								},
								{
									label: __(
										'Text over image',
										'brigade-blocks-addons'
									),
									value: 'overlay',
								},
								{
									label: __(
										'Compact (thumbnail + title)',
										'brigade-blocks-addons'
									),
									value: 'compact',
								},
							] }
							onChange={ set( 'cardStyle' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					{ a.layout !== 'masonry' && a.cardStyle !== 'compact' && (
						<SelectControl
							label={ __(
								'Image aspect ratio',
								'brigade-blocks-addons'
							) }
							value={ a.imageRatio }
							options={ ASPECT_RATIOS }
							onChange={ set( 'imageRatio' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					{ a.cardStyle !== 'compact' && (
						<SelectControl
							label={ __(
								'Image resolution',
								'brigade-blocks-addons'
							) }
							value={ a.imageSize }
							options={ imageSizes.map( ( s ) => ( {
								label: s.name,
								value: s.slug,
							} ) ) }
							onChange={ set( 'imageSize' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'Card content', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __(
							'Featured image',
							'brigade-blocks-addons'
						) }
						checked={ a.showImage }
						onChange={ set( 'showImage' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Categories', 'brigade-blocks-addons' ) }
						checked={ a.showTerms }
						onChange={ set( 'showTerms' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Date', 'brigade-blocks-addons' ) }
						checked={ a.showDate }
						onChange={ set( 'showDate' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Author', 'brigade-blocks-addons' ) }
						checked={ a.showAuthor }
						onChange={ set( 'showAuthor' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Reading time', 'brigade-blocks-addons' ) }
						checked={ a.showReadTime }
						onChange={ set( 'showReadTime' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Excerpt', 'brigade-blocks-addons' ) }
						checked={ a.showExcerpt }
						onChange={ set( 'showExcerpt' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showExcerpt && (
						<RangeControl
							label={ __(
								'Excerpt length (words)',
								'brigade-blocks-addons'
							) }
							value={ a.excerptLength }
							min={ 5 }
							max={ 80 }
							onChange={ ( v ) =>
								setAttributes( { excerptLength: v || 20 } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<ToggleControl
						label={ __(
							'"Read more" link',
							'brigade-blocks-addons'
						) }
						checked={ a.showReadMore }
						onChange={ set( 'showReadMore' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showReadMore && (
						<TextControl
							label={ __(
								'Read more text',
								'brigade-blocks-addons'
							) }
							value={ a.readMoreText }
							placeholder={ __(
								'Read more',
								'brigade-blocks-addons'
							) }
							onChange={ set( 'readMoreText' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<SelectControl
						label={ __( 'Title tag', 'brigade-blocks-addons' ) }
						value={ a.titleTag }
						options={ [ 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ].map(
							( t ) => ( { label: t.toUpperCase(), value: t } )
						) }
						onChange={ set( 'titleTag' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>

				{ isSlide ? (
					<PanelBody
						title={ __( 'Carousel', 'brigade-blocks-addons' ) }
						initialOpen={ false }
					>
						<ToggleControl
							label={ __( 'Arrows', 'brigade-blocks-addons' ) }
							checked={ a.showArrows }
							onChange={ set( 'showArrows' ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Dots', 'brigade-blocks-addons' ) }
							checked={ a.showDots }
							onChange={ set( 'showDots' ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __(
								'Loop back to the start',
								'brigade-blocks-addons'
							) }
							checked={ a.loop }
							onChange={ set( 'loop' ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Autoplay', 'brigade-blocks-addons' ) }
							help={ __(
								'Pauses on hover and focus, and never runs for visitors who prefer reduced motion. A pause button is shown.',
								'brigade-blocks-addons'
							) }
							checked={ a.autoplay }
							onChange={ set( 'autoplay' ) }
							__nextHasNoMarginBottom
						/>
						{ a.autoplay && (
							<RangeControl
								label={ __(
									'Delay (ms)',
									'brigade-blocks-addons'
								) }
								value={ a.autoplayDelay }
								min={ 2000 }
								max={ 15000 }
								step={ 500 }
								onChange={ ( v ) =>
									setAttributes( {
										autoplayDelay: v || 5000,
									} )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						) }
					</PanelBody>
				) : (
					<PanelBody
						title={ __(
							'Load more & filter (AJAX)',
							'brigade-blocks-addons'
						) }
						initialOpen={ false }
					>
						<SelectControl
							label={ __(
								'More posts',
								'brigade-blocks-addons'
							) }
							value={ a.pagination }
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
										'"Load more" button',
										'brigade-blocks-addons'
									),
									value: 'load-more',
								},
								{
									label: __(
										'Infinite scroll',
										'brigade-blocks-addons'
									),
									value: 'infinite',
								},
							] }
							onChange={ set( 'pagination' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						{ a.pagination === 'load-more' && (
							<TextControl
								label={ __(
									'Button text',
									'brigade-blocks-addons'
								) }
								value={ a.loadMoreText }
								placeholder={ __(
									'Load more',
									'brigade-blocks-addons'
								) }
								onChange={ set( 'loadMoreText' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						) }
						{ a.source !== 'related' && (
							<SelectControl
								label={ __(
									'Filter bar',
									'brigade-blocks-addons'
								) }
								help={ __(
									'Buttons that filter the posts without reloading the page. Uses the terms you selected above, or the most used ones.',
									'brigade-blocks-addons'
								) }
								value={ a.filterTaxonomy }
								options={ [
									{
										label: __(
											'None',
											'brigade-blocks-addons'
										),
										value: '',
									},
									...taxonomies.map( ( tax ) => ( {
										label: tax.name,
										value: tax.slug,
									} ) ),
								] }
								onChange={ set( 'filterTaxonomy' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						) }
						<TextControl
							label={ __(
								'Message when nothing is found',
								'brigade-blocks-addons'
							) }
							value={ a.emptyMessage }
							placeholder={ __(
								'No posts found.',
								'brigade-blocks-addons'
							) }
							onChange={ set( 'emptyMessage' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					</PanelBody>
				) }
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/posts"
						attributes={ attributes }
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
