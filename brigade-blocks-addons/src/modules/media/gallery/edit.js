import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	TextControl,
	TextareaControl,
	ToolbarGroup,
	ToolbarButton,
	Button,
	__experimentalHStack as HStack,
} from '@wordpress/components';
import { blockIcon } from '../../../shared/icons';
import {
	ASPECT_RATIOS,
	ImageSizeControl,
	mediaUrl,
} from '../../../shared/media';
import { createPresets } from '../../../shared/presets';
import metadata from './block.json';

const LAYOUTS = [
	{ label: __( 'Grid', 'brigade-blocks-addons' ), value: 'grid' },
	{ label: __( 'Masonry', 'brigade-blocks-addons' ), value: 'masonry' },
	{ label: __( 'Carousel', 'brigade-blocks-addons' ), value: 'carousel' },
	{
		label: __( 'Slider (one at a time)', 'brigade-blocks-addons' ),
		value: 'slider',
	},
];

/**
 * One Gallery block, several layouts: each layout brings its own starting values.
 * Masonry keeps natural image heights; the slider shows wide images with captions
 * over them.
 */
const presetChanges = createPresets(
	{
		layout: {
			masonry: { imageRatio: 'auto' },
			slider: { imageRatio: '16/9', captions: 'overlay' },
		},
	},
	metadata
);

/**
 * Gallery item from a media-library object, keeping edits (caption, alt, tags) the
 * user already made to the same image.
 *
 * @param {Object} media    Media object.
 * @param {Object} existing Existing item for the same attachment, if any.
 * @return {Object} Item.
 */
function toItem( media, existing = {} ) {
	return {
		id: media.id,
		url: mediaUrl( media, 'large' ),
		alt: existing.alt ?? media.alt ?? '',
		caption:
			existing.caption ??
			( typeof media.caption === 'string'
				? media.caption
				: media.caption?.raw ) ??
			'',
		tags: existing.tags ?? '',
	};
}

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const a = attributes;
	const images = a.images || [];
	const [ selected, setSelected ] = useState( null );
	const slides = a.layout === 'carousel' || a.layout === 'slider';
	const current = selected !== null ? images[ selected ] : null;

	const setImages = ( next ) => setAttributes( { images: next } );
	const updateItem = ( i, patch ) =>
		setImages(
			images.map( ( item, n ) =>
				n === i ? { ...item, ...patch } : item
			)
		);
	const move = ( i, dir ) => {
		const j = i + dir;
		if ( j < 0 || j >= images.length ) {
			return;
		}
		const next = [ ...images ];
		[ next[ i ], next[ j ] ] = [ next[ j ], next[ i ] ];
		setImages( next );
		setSelected( j );
	};
	const remove = ( i ) => {
		setImages( images.filter( ( _, n ) => n !== i ) );
		setSelected( null );
	};
	const onSelectImages = ( list ) => {
		const byId = Object.fromEntries(
			images
				.filter( ( item ) => item.id )
				.map( ( item ) => [ item.id, item ] )
		);
		// Images added by URL (no attachment) are kept after the library ones.
		setImages( [
			...list.map( ( media ) => toItem( media, byId[ media.id ] ) ),
			...images.filter( ( item ) => ! item.id ),
		] );
		setSelected( null );
	};

	const cols = a.layout === 'slider' ? 1 : a.columns;
	const colsT = a.layout === 'slider' ? 1 : a.columnsTablet;
	const colsM = a.layout === 'slider' ? 1 : a.columnsMobile;
	const ratio = a.layout === 'masonry' ? 'auto' : a.imageRatio;
	const tags = [
		...new Map(
			images
				.flatMap( ( item ) => ( item.tags || '' ).split( ',' ) )
				.map( ( tag ) => tag.trim() )
				.filter( Boolean )
				.map( ( tag ) => [ tag.toLowerCase(), tag ] )
		).values(),
	];
	const showFilter = a.filter && ! slides && tags.length > 0;

	// One useBlockProps() call for both states (hooks must run in the same order).
	const blockProps = useBlockProps(
		! images.length
			? {}
			: {
					className: `wpbb-gallery is-layout-${ a.layout } has-hover-${ a.hover } has-captions-${ a.captions }`,
					style: {
						'--wpbb-cols': cols,
						'--wpbb-cols-t': colsT,
						'--wpbb-cols-m': colsM,
						'--wpbb-gallery-gap': `${ a.gap }px`,
						...( ratio !== 'auto'
							? { '--wpbb-gallery-ratio': ratio }
							: {} ),
					},
			  }
	);

	if ( ! images.length ) {
		return (
			<div { ...blockProps }>
				<MediaPlaceholder
					icon={ blockIcon( 'image' ).src }
					labels={ {
						title: __( 'Gallery', 'brigade-blocks-addons' ),
						instructions: __(
							'Upload images or pick them from the Media Library.',
							'brigade-blocks-addons'
						),
					} }
					accept="image/*"
					allowedTypes={ [ 'image' ] }
					multiple
					gallery
					onSelect={ onSelectImages }
				/>
			</div>
		);
	}

	return (
		<>
			<BlockControls group="other">
				<MediaUploadCheck>
					<MediaUpload
						allowedTypes={ [ 'image' ] }
						multiple
						gallery
						value={ images
							.filter( ( item ) => item.id )
							.map( ( item ) => item.id ) }
						onSelect={ onSelectImages }
						render={ ( { open } ) => (
							<ToolbarGroup>
								<ToolbarButton onClick={ open }>
									{ __(
										'Edit gallery',
										'brigade-blocks-addons'
									) }
								</ToolbarButton>
							</ToolbarGroup>
						) }
					/>
				</MediaUploadCheck>
			</BlockControls>

			<InspectorControls>
				<PanelBody title={ __( 'Layout', 'brigade-blocks-addons' ) }>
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
					{ a.layout !== 'slider' && (
						<>
							<RangeControl
								label={ __(
									'Columns (desktop)',
									'brigade-blocks-addons'
								) }
								value={ a.columns }
								min={ 1 }
								max={ 8 }
								onChange={ ( v ) =>
									setAttributes( { columns: v ?? 3 } )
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
								max={ 6 }
								onChange={ ( v ) =>
									setAttributes( { columnsTablet: v ?? 2 } )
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
								max={ 4 }
								onChange={ ( v ) =>
									setAttributes( { columnsMobile: v ?? 1 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<RangeControl
						label={ __( 'Gap (px)', 'brigade-blocks-addons' ) }
						value={ a.gap }
						min={ 0 }
						max={ 80 }
						onChange={ ( v ) => setAttributes( { gap: v ?? 16 } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.layout !== 'masonry' && (
						<SelectControl
							label={ __(
								'Image ratio',
								'brigade-blocks-addons'
							) }
							value={ a.imageRatio }
							options={ ASPECT_RATIOS }
							onChange={ ( v ) =>
								setAttributes( { imageRatio: v } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<ImageSizeControl
						id={ images.find( ( item ) => item.id )?.id }
						value={ a.sizeSlug }
						onChange={ ( v ) => setAttributes( { sizeSlug: v } ) }
					/>
				</PanelBody>

				<PanelBody
					title={ __( 'Images', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Click opens', 'brigade-blocks-addons' ) }
						value={ a.linkTo }
						options={ [
							{
								label: __(
									'Lightbox',
									'brigade-blocks-addons'
								),
								value: 'lightbox',
							},
							{
								label: __(
									'Image file',
									'brigade-blocks-addons'
								),
								value: 'file',
							},
							{
								label: __( 'Nothing', 'brigade-blocks-addons' ),
								value: 'none',
							},
						] }
						onChange={ ( v ) => setAttributes( { linkTo: v } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Captions', 'brigade-blocks-addons' ) }
						value={ a.captions }
						options={ [
							{
								label: __( 'Hidden', 'brigade-blocks-addons' ),
								value: 'none',
							},
							{
								label: __(
									'Below the image',
									'brigade-blocks-addons'
								),
								value: 'below',
							},
							{
								label: __(
									'Over the image',
									'brigade-blocks-addons'
								),
								value: 'overlay',
							},
						] }
						onChange={ ( v ) => setAttributes( { captions: v } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Hover effect', 'brigade-blocks-addons' ) }
						value={ a.hover }
						options={ [
							{
								label: __( 'Zoom', 'brigade-blocks-addons' ),
								value: 'zoom',
							},
							{
								label: __( 'Lift', 'brigade-blocks-addons' ),
								value: 'lift',
							},
							{
								label: __(
									'Grayscale to colour',
									'brigade-blocks-addons'
								),
								value: 'grayscale',
							},
							{
								label: __( 'None', 'brigade-blocks-addons' ),
								value: 'none',
							},
						] }
						onChange={ ( v ) => setAttributes( { hover: v } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>

				{ ! slides && (
					<PanelBody
						title={ __( 'Filter', 'brigade-blocks-addons' ) }
						initialOpen={ a.filter }
					>
						<ToggleControl
							label={ __(
								'Show filter buttons',
								'brigade-blocks-addons'
							) }
							help={ __(
								'Builds a button for every tag. Add tags to each image under “Selected image” (click an image).',
								'brigade-blocks-addons'
							) }
							checked={ a.filter }
							onChange={ ( v ) => setAttributes( { filter: v } ) }
							__nextHasNoMarginBottom
						/>
						{ a.filter && (
							<TextControl
								label={ __(
									'“All” button label',
									'brigade-blocks-addons'
								) }
								value={ a.filterAllLabel }
								placeholder={ __(
									'All',
									'brigade-blocks-addons'
								) }
								onChange={ ( v ) =>
									setAttributes( { filterAllLabel: v } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						) }
						{ a.filter && ! tags.length && (
							<p className="components-base-control__help">
								{ __(
									'No tags yet — the filter appears once images have tags.',
									'brigade-blocks-addons'
								) }
							</p>
						) }
					</PanelBody>
				) }

				{ slides && (
					<PanelBody
						title={ __( 'Carousel', 'brigade-blocks-addons' ) }
						initialOpen={ false }
					>
						<ToggleControl
							label={ __( 'Arrows', 'brigade-blocks-addons' ) }
							checked={ a.showArrows }
							onChange={ ( v ) =>
								setAttributes( { showArrows: v } )
							}
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Dots', 'brigade-blocks-addons' ) }
							checked={ a.showDots }
							onChange={ ( v ) =>
								setAttributes( { showDots: v } )
							}
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Loop', 'brigade-blocks-addons' ) }
							checked={ a.loop }
							onChange={ ( v ) => setAttributes( { loop: v } ) }
							__nextHasNoMarginBottom
						/>
						<ToggleControl
							label={ __( 'Autoplay', 'brigade-blocks-addons' ) }
							help={ __(
								'Pauses on hover and focus, has a pause button, and never runs for visitors who prefer reduced motion.',
								'brigade-blocks-addons'
							) }
							checked={ a.autoplay }
							onChange={ ( v ) =>
								setAttributes( { autoplay: v } )
							}
							__nextHasNoMarginBottom
						/>
						{ a.autoplay && (
							<RangeControl
								label={ __(
									'Delay (seconds)',
									'brigade-blocks-addons'
								) }
								value={ a.autoplayDelay / 1000 }
								min={ 2 }
								max={ 15 }
								onChange={ ( v ) =>
									setAttributes( {
										autoplayDelay: ( v ?? 5 ) * 1000,
									} )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						) }
					</PanelBody>
				) }

				{ current && (
					<PanelBody
						title={ sprintf(
							/* translators: %d: image number */
							__(
								'Selected image (%d)',
								'brigade-blocks-addons'
							),
							selected + 1
						) }
					>
						<img
							className="wpbb-gallery-editor__thumb"
							src={ current.url }
							alt=""
						/>
						<TextareaControl
							label={ __(
								'Alternative text',
								'brigade-blocks-addons'
							) }
							help={ __(
								'Describe the image for people who can’t see it. Leave empty if it is purely decorative.',
								'brigade-blocks-addons'
							) }
							value={ current.alt }
							onChange={ ( v ) =>
								updateItem( selected, { alt: v } )
							}
							__nextHasNoMarginBottom
						/>
						<TextControl
							label={ __( 'Caption', 'brigade-blocks-addons' ) }
							value={ current.caption }
							onChange={ ( v ) =>
								updateItem( selected, { caption: v } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<TextControl
							label={ __(
								'Filter tags',
								'brigade-blocks-addons'
							) }
							help={ __(
								'Comma-separated, e.g. “Interior, Kitchen”.',
								'brigade-blocks-addons'
							) }
							value={ current.tags }
							onChange={ ( v ) =>
								updateItem( selected, { tags: v } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<HStack justify="flex-start" wrap>
							<Button
								variant="secondary"
								size="compact"
								disabled={ selected === 0 }
								onClick={ () => move( selected, -1 ) }
							>
								{ __(
									'Move earlier',
									'brigade-blocks-addons'
								) }
							</Button>
							<Button
								variant="secondary"
								size="compact"
								disabled={ selected === images.length - 1 }
								onClick={ () => move( selected, 1 ) }
							>
								{ __( 'Move later', 'brigade-blocks-addons' ) }
							</Button>
							<Button
								variant="tertiary"
								size="compact"
								isDestructive
								onClick={ () => remove( selected ) }
							>
								{ __( 'Remove', 'brigade-blocks-addons' ) }
							</Button>
						</HStack>
					</PanelBody>
				) }
			</InspectorControls>

			<div { ...blockProps }>
				{ showFilter && (
					<div className="wpbb-gallery__filter" aria-hidden="true">
						<span className="wpbb-gallery__filter-btn is-active">
							{ a.filterAllLabel ||
								__( 'All', 'brigade-blocks-addons' ) }
						</span>
						{ tags.map( ( tag ) => (
							<span
								key={ tag }
								className="wpbb-gallery__filter-btn"
							>
								{ tag }
							</span>
						) ) }
					</div>
				) }
				<div className="wpbb-gallery__items">
					{ images.map( ( item, i ) => (
						<figure
							key={ `${ item.id || item.url }-${ i }` }
							className={ `wpbb-gallery__item${
								isSelected && selected === i
									? ' is-selected'
									: ''
							}` }
						>
							<button
								type="button"
								className="wpbb-gallery-editor__pick"
								onClick={ () => setSelected( i ) }
								aria-label={ sprintf(
									/* translators: %d: image number */
									__(
										'Edit image %d',
										'brigade-blocks-addons'
									),
									i + 1
								) }
							>
								<span className="wpbb-gallery__media">
									<img
										className="wpbb-gallery__img"
										src={ item.url }
										alt={ item.alt }
									/>
								</span>
							</button>
							{ a.captions !== 'none' && item.caption && (
								<figcaption className="wpbb-gallery__caption">
									{ item.caption }
								</figcaption>
							) }
						</figure>
					) ) }
				</div>
			</div>
		</>
	);
}
