import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
	URLInput,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	Button,
	Notice,
} from '@wordpress/components';
import { Icon } from '../../../shared/icons';
import parseVideoUrl from '../../../shared/video';

export default function Edit( { attributes, setAttributes } ) {
	const {
		url,
		posterId,
		poster,
		title,
		aspectRatio,
		facade,
		autoplay,
		muted,
		loop,
		controls,
		rounded,
	} = attributes;
	const { provider, id } = parseVideoUrl( url );

	const blockProps = useBlockProps( {
		className: `wpbb-video is-provider-${ provider || 'none' }${
			rounded ? ' is-rounded' : ''
		}`,
	} );

	const thumb =
		poster ||
		( provider === 'youtube'
			? `https://i.ytimg.com/vi/${ id }/hqdefault.jpg`
			: '' );

	const sourcePicker = (
		<div className="wpbb-video__source">
			<URLInput
				label={ __( 'Video URL', 'brigade-blocks-addons' ) }
				value={ url }
				onChange={ ( value ) =>
					setAttributes( { url: value, videoId: 0 } )
				}
				placeholder="https://www.youtube.com/watch?v=…"
				disableSuggestions
				__nextHasNoMarginBottom
			/>
			<MediaUploadCheck>
				<MediaUpload
					allowedTypes={ [ 'video' ] }
					onSelect={ ( media ) =>
						setAttributes( { url: media.url, videoId: media.id } )
					}
					render={ ( { open } ) => (
						<Button variant="secondary" onClick={ open }>
							{ __(
								'Upload or choose from Media Library',
								'brigade-blocks-addons'
							) }
						</Button>
					) }
				/>
			</MediaUploadCheck>
		</div>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Video', 'brigade-blocks-addons' ) }>
					{ sourcePicker }
					{ !! url && ! provider && (
						<Notice status="warning" isDismissible={ false }>
							{ __(
								'Unrecognised URL. Use a YouTube or Vimeo link, or a video file (.mp4, .webm).',
								'brigade-blocks-addons'
							) }
						</Notice>
					) }
					<TextControl
						label={ __(
							'Accessible title',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Describes the video to screen-reader users.',
							'brigade-blocks-addons'
						) }
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Aspect ratio', 'brigade-blocks-addons' ) }
						value={ aspectRatio }
						options={ [ '16/9', '4/3', '1/1', '9/16', '21/9' ].map(
							( value ) => ( {
								label: value.replace( '/', ':' ),
								value,
							} )
						) }
						onChange={ ( value ) =>
							setAttributes( { aspectRatio: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Rounded corners',
							'brigade-blocks-addons'
						) }
						checked={ rounded }
						onChange={ ( value ) =>
							setAttributes( { rounded: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Playback', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					{ provider !== 'file' && (
						<ToggleControl
							label={ __(
								'Load player on click',
								'brigade-blocks-addons'
							) }
							help={ __(
								'Shows a poster and loads YouTube/Vimeo only when played. Faster and more private.',
								'brigade-blocks-addons'
							) }
							checked={ facade }
							onChange={ ( value ) =>
								setAttributes( { facade: value } )
							}
							__nextHasNoMarginBottom
						/>
					) }
					<ToggleControl
						label={ __(
							'Autoplay (muted)',
							'brigade-blocks-addons'
						) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Muted', 'brigade-blocks-addons' ) }
						checked={ muted || autoplay }
						disabled={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { muted: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Loop', 'brigade-blocks-addons' ) }
						checked={ loop }
						onChange={ ( value ) =>
							setAttributes( { loop: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Show controls', 'brigade-blocks-addons' ) }
						checked={ controls }
						onChange={ ( value ) =>
							setAttributes( { controls: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Poster image', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<MediaUploadCheck>
						<MediaUpload
							allowedTypes={ [ 'image' ] }
							value={ posterId }
							onSelect={ ( media ) =>
								setAttributes( {
									posterId: media.id,
									poster: media.url,
								} )
							}
							render={ ( { open } ) => (
								<Button variant="secondary" onClick={ open }>
									{ poster
										? __(
												'Replace poster',
												'brigade-blocks-addons'
										  )
										: __(
												'Choose poster',
												'brigade-blocks-addons'
										  ) }
								</Button>
							) }
						/>
					</MediaUploadCheck>
					{ !! poster && (
						<Button
							variant="link"
							isDestructive
							onClick={ () =>
								setAttributes( { posterId: 0, poster: '' } )
							}
						>
							{ __( 'Remove poster', 'brigade-blocks-addons' ) }
						</Button>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ ! url ? (
					<div className="wpbb-editor-placeholder">
						<Icon name="play-circle" size={ 32 } />
						<strong>
							{ __( 'Video', 'brigade-blocks-addons' ) }
						</strong>
						{ sourcePicker }
					</div>
				) : (
					<div
						className="wpbb-video__frame"
						style={ { aspectRatio } }
					>
						{ provider === 'file' ? (
							// eslint-disable-next-line jsx-a11y/media-has-caption
							<video
								src={ url }
								poster={ poster || undefined }
								controls
								preload="metadata"
							/>
						) : (
							<span className="wpbb-video__facade">
								{ thumb && <img src={ thumb } alt="" /> }
								<span className="wpbb-video__play">
									<Icon name="play-circle" size={ 30 } />
								</span>
							</span>
						) }
					</div>
				) }
			</div>
		</>
	);
}
