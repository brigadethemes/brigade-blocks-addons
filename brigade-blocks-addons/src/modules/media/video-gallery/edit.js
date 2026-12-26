import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	TextControl,
	Button,
	Placeholder,
	__experimentalHStack as HStack,
} from '@wordpress/components';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import parseVideoUrl from '../../../shared/video';

/**
 * Poster shown for a video: chosen image, else the YouTube thumbnail, else none (the
 * tile shows the brand play badge on ink).
 *
 * @param {Object} video Video item.
 * @return {string} URL or ''.
 */
function posterOf( video ) {
	if ( video.poster ) {
		return video.poster;
	}
	const parsed = parseVideoUrl( video.url );
	return parsed.provider === 'youtube'
		? `https://i.ytimg.com/vi/${ parsed.id }/hqdefault.jpg`
		: '';
}

function VideoFields( { video, index, count, onChange, onMove, onRemove } ) {
	const parsed = parseVideoUrl( video.url );
	return (
		<div className="wpbb-vgallery-editor__row">
			<TextControl
				label={ sprintf(
					/* translators: %d: video number */
					__( 'Video %d URL', 'brigade-blocks-addons' ),
					index + 1
				) }
				help={
					video.url && ! parsed.provider
						? __(
								'Use a YouTube or Vimeo link, or a video file (.mp4, .webm).',
								'brigade-blocks-addons'
						  )
						: undefined
				}
				value={ video.url }
				placeholder="https://www.youtube.com/watch?v=…"
				onChange={ ( url ) => onChange( { url } ) }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			<TextControl
				label={ __( 'Title', 'brigade-blocks-addons' ) }
				value={ video.title }
				onChange={ ( title ) => onChange( { title } ) }
				__nextHasNoMarginBottom
				__next40pxDefaultSize
			/>
			<HStack justify="flex-start" wrap>
				<MediaUploadCheck>
					<MediaUpload
						allowedTypes={ [ 'image' ] }
						value={ video.posterId }
						onSelect={ ( media ) =>
							onChange( {
								posterId: media.id,
								poster: media.sizes?.large?.url || media.url,
							} )
						}
						render={ ( { open } ) => (
							<Button
								variant="secondary"
								size="compact"
								onClick={ open }
							>
								{ video.poster
									? __(
											'Replace poster',
											'brigade-blocks-addons'
									  )
									: __(
											'Custom poster',
											'brigade-blocks-addons'
									  ) }
							</Button>
						) }
					/>
				</MediaUploadCheck>
				{ video.poster && (
					<Button
						variant="tertiary"
						size="compact"
						onClick={ () =>
							onChange( { posterId: 0, poster: '' } )
						}
					>
						{ __( 'Remove poster', 'brigade-blocks-addons' ) }
					</Button>
				) }
			</HStack>
			<HStack justify="flex-start" wrap>
				<Button
					variant="tertiary"
					size="compact"
					disabled={ index === 0 }
					onClick={ () => onMove( -1 ) }
				>
					{ __( 'Move up', 'brigade-blocks-addons' ) }
				</Button>
				<Button
					variant="tertiary"
					size="compact"
					disabled={ index === count - 1 }
					onClick={ () => onMove( 1 ) }
				>
					{ __( 'Move down', 'brigade-blocks-addons' ) }
				</Button>
				<Button
					variant="tertiary"
					size="compact"
					isDestructive
					onClick={ onRemove }
				>
					{ __( 'Remove', 'brigade-blocks-addons' ) }
				</Button>
			</HStack>
		</div>
	);
}

export default function Edit( { attributes, setAttributes } ) {
	const a = attributes;
	const videos = a.videos || [];
	const [ draft, setDraft ] = useState( '' );
	const setVideos = ( next ) => setAttributes( { videos: next } );
	const update = ( i, patch ) =>
		setVideos(
			videos.map( ( v, n ) => ( n === i ? { ...v, ...patch } : v ) )
		);
	const move = ( i, dir ) => {
		const j = i + dir;
		const next = [ ...videos ];
		[ next[ i ], next[ j ] ] = [ next[ j ], next[ i ] ];
		setVideos( next );
	};
	const add = ( url, extra = {} ) =>
		setVideos( [
			...videos,
			{ url, title: '', posterId: 0, poster: '', ...extra },
		] );
	const valid = videos.filter( ( v ) => parseVideoUrl( v.url ).provider );

	const blockProps = useBlockProps( {
		className: `wpbb-vgallery is-layout-${ a.layout }`,
		style: {
			'--wpbb-cols': a.columns,
			'--wpbb-cols-t': a.columnsTablet,
			'--wpbb-cols-m': a.columnsMobile,
			'--wpbb-gallery-gap': `${ a.gap }px`,
			'--wpbb-gallery-ratio': a.aspectRatio,
		},
	} );

	const addControls = (
		<>
			<HStack alignment="bottom">
				<TextControl
					label={ __( 'Add a video URL', 'brigade-blocks-addons' ) }
					value={ draft }
					placeholder="https://youtu.be/…"
					onChange={ setDraft }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
				<Button
					variant="primary"
					disabled={ ! parseVideoUrl( draft ).provider }
					onClick={ () => {
						add( draft.trim() );
						setDraft( '' );
					} }
					__next40pxDefaultSize
				>
					{ __( 'Add', 'brigade-blocks-addons' ) }
				</Button>
			</HStack>
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ 'video' ] }
					multiple
					onSelect={ ( list ) =>
						setVideos( [
							...videos,
							...list.map( ( m ) => ( {
								url: m.url,
								title: m.title || '',
								posterId: 0,
								poster: '',
							} ) ),
						] )
					}
					render={ ( { open } ) => (
						<Button variant="link" onClick={ open }>
							{ __(
								'Or add video files from the Media Library',
								'brigade-blocks-addons'
							) }
						</Button>
					) }
				/>
			</MediaUploadCheck>
		</>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Videos', 'brigade-blocks-addons' ) }>
					{ videos.map( ( video, i ) => (
						<VideoFields
							key={ i }
							video={ video }
							index={ i }
							count={ videos.length }
							onChange={ ( patch ) => update( i, patch ) }
							onMove={ ( dir ) => move( i, dir ) }
							onRemove={ () =>
								setVideos(
									videos.filter( ( _, n ) => n !== i )
								)
							}
						/>
					) ) }
					{ addControls }
				</PanelBody>
				<PanelBody
					title={ __( 'Layout', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<Segmented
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
						onChange={ ( v ) => setAttributes( { layout: v } ) }
					/>
					<RangeControl
						label={ __(
							'Columns (desktop)',
							'brigade-blocks-addons'
						) }
						value={ a.columns }
						min={ 1 }
						max={ 6 }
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
						max={ 4 }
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
						max={ 3 }
						onChange={ ( v ) =>
							setAttributes( { columnsMobile: v ?? 1 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Gap (px)', 'brigade-blocks-addons' ) }
						value={ a.gap }
						min={ 0 }
						max={ 80 }
						onChange={ ( v ) => setAttributes( { gap: v ?? 24 } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Aspect ratio', 'brigade-blocks-addons' ) }
						value={ a.aspectRatio }
						options={ [
							{ label: '16:9', value: '16/9' },
							{ label: '4:3', value: '4/3' },
							{ label: '1:1', value: '1/1' },
							{
								label: __(
									'9:16 (vertical)',
									'brigade-blocks-addons'
								),
								value: '9/16',
							},
						] }
						onChange={ ( v ) =>
							setAttributes( { aspectRatio: v } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Playback', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<Segmented
						label={ __( 'Play videos', 'brigade-blocks-addons' ) }
						value={ a.playIn }
						options={ [
							{
								label: __(
									'In a lightbox',
									'brigade-blocks-addons'
								),
								value: 'lightbox',
							},
							{
								label: __(
									'In place',
									'brigade-blocks-addons'
								),
								value: 'inline',
							},
						] }
						onChange={ ( v ) => setAttributes( { playIn: v } ) }
					/>
					<p className="components-base-control__help">
						{ __(
							'Players load only when a visitor clicks play. YouTube uses youtube-nocookie.com and Vimeo uses Do Not Track.',
							'brigade-blocks-addons'
						) }
					</p>
					<ToggleControl
						label={ __( 'Show titles', 'brigade-blocks-addons' ) }
						checked={ a.showTitles }
						onChange={ ( v ) => setAttributes( { showTitles: v } ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				{ a.layout === 'carousel' && (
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
							checked={ a.autoplay }
							onChange={ ( v ) =>
								setAttributes( { autoplay: v } )
							}
							__nextHasNoMarginBottom
						/>
					</PanelBody>
				) }
			</InspectorControls>

			<div { ...blockProps }>
				{ valid.length ? (
					<div className="wpbb-vgallery__items">
						{ valid.map( ( video, i ) => {
							const poster = posterOf( video );
							return (
								<figure
									key={ i }
									className="wpbb-vgallery__item"
								>
									<span className="wpbb-vgallery__media">
										{ poster && (
											<img
												className="wpbb-vgallery__poster"
												src={ poster }
												alt=""
											/>
										) }
										<span
											className="wpbb-vgallery__play"
											aria-hidden="true"
										/>
									</span>
									{ a.showTitles && video.title && (
										<figcaption className="wpbb-vgallery__title">
											{ video.title }
										</figcaption>
									) }
								</figure>
							);
						} ) }
					</div>
				) : (
					<Placeholder
						icon={ blockIcon( 'play-circle' ).src }
						label={ __( 'Video Gallery', 'brigade-blocks-addons' ) }
						instructions={ __(
							'Add YouTube or Vimeo links, or video files. You can also add them in the block settings.',
							'brigade-blocks-addons'
						) }
					>
						<div className="wpbb-vgallery-editor__add">
							{ addControls }
						</div>
					</Placeholder>
				) }
			</div>
		</>
	);
}
