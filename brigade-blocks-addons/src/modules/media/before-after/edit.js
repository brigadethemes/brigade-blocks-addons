import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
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
	Button,
	BaseControl,
} from '@wordpress/components';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import {
	ASPECT_RATIOS,
	ImageSizeControl,
	mediaUrl,
} from '../../../shared/media';

const SIDES = [ 'before', 'after' ];

export default function Edit( { attributes, setAttributes } ) {
	const a = attributes;
	const labelOf = {
		before: __( 'Before', 'brigade-blocks-addons' ),
		after: __( 'After', 'brigade-blocks-addons' ),
	};
	const pick = ( side ) => ( media ) =>
		setAttributes( {
			[ `${ side }Id` ]: media.id || 0,
			[ `${ side }Url` ]: media.id
				? mediaUrl( media, a.sizeSlug )
				: media.url || '',
			[ `${ side }Alt` ]: media.alt || a[ `${ side }Alt` ] || '',
		} );
	const ready = a.beforeUrl && a.afterUrl;
	const vertical = a.orientation === 'vertical';

	const blockProps = useBlockProps(
		ready
			? {
					className: `wpbb-ba ${
						vertical ? 'is-vertical' : 'is-horizontal'
					}${ a.aspectRatio !== 'auto' ? ' has-ratio' : '' }`,
					style: {
						'--wpbb-ba-pos': `${ a.start }%`,
						...( a.aspectRatio !== 'auto'
							? { '--wpbb-ba-ratio': a.aspectRatio }
							: {} ),
					},
			  }
			: { className: 'wpbb-ba-editor__setup' }
	);

	const inspector = (
		<InspectorControls>
			<PanelBody title={ __( 'Images', 'brigade-blocks-addons' ) }>
				{ SIDES.map( ( side ) => (
					<BaseControl
						key={ side }
						__nextHasNoMarginBottom
						id={ `wpbb-ba-${ side }` }
						label={ labelOf[ side ] }
						className="wpbb-ba-editor__side"
					>
						{ a[ `${ side }Url` ] && (
							<img
								className="wpbb-ba-editor__thumb"
								src={ a[ `${ side }Url` ] }
								alt=""
							/>
						) }
						<MediaUploadCheck>
							<MediaUpload
								allowedTypes={ [ 'image' ] }
								value={ a[ `${ side }Id` ] }
								onSelect={ pick( side ) }
								render={ ( { open } ) => (
									<Button
										variant="secondary"
										onClick={ open }
									>
										{ a[ `${ side }Url` ]
											? __(
													'Replace image',
													'brigade-blocks-addons'
											  )
											: __(
													'Choose image',
													'brigade-blocks-addons'
											  ) }
									</Button>
								) }
							/>
						</MediaUploadCheck>
						{ a[ `${ side }Url` ] && (
							<TextareaControl
								label={ __(
									'Alternative text',
									'brigade-blocks-addons'
								) }
								value={ a[ `${ side }Alt` ] }
								onChange={ ( v ) =>
									setAttributes( { [ `${ side }Alt` ]: v } )
								}
								__nextHasNoMarginBottom
							/>
						) }
					</BaseControl>
				) ) }
				<ImageSizeControl
					id={ a.beforeId || a.afterId }
					value={ a.sizeSlug }
					onChange={ ( v ) => setAttributes( { sizeSlug: v } ) }
				/>
			</PanelBody>
			<PanelBody title={ __( 'Comparison', 'brigade-blocks-addons' ) }>
				<Segmented
					label={ __( 'Direction', 'brigade-blocks-addons' ) }
					value={ a.orientation }
					options={ [
						{
							label: __(
								'Side by side',
								'brigade-blocks-addons'
							),
							value: 'horizontal',
						},
						{
							label: __(
								'Top and bottom',
								'brigade-blocks-addons'
							),
							value: 'vertical',
						},
					] }
					onChange={ ( v ) => setAttributes( { orientation: v } ) }
				/>
				<RangeControl
					label={ __(
						'Starting position (%)',
						'brigade-blocks-addons'
					) }
					value={ a.start }
					min={ 0 }
					max={ 100 }
					onChange={ ( v ) => setAttributes( { start: v ?? 50 } ) }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
				<SelectControl
					label={ __( 'Aspect ratio', 'brigade-blocks-addons' ) }
					value={ a.aspectRatio }
					options={ ASPECT_RATIOS }
					help={ __(
						'“Original” uses the Before image’s shape. Use two images of the same size for the best result.',
						'brigade-blocks-addons'
					) }
					onChange={ ( v ) => setAttributes( { aspectRatio: v } ) }
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
				<ToggleControl
					label={ __( 'Follow the mouse', 'brigade-blocks-addons' ) }
					help={ __(
						'On desktop the divider follows the pointer without dragging. Touch and keyboard work as usual.',
						'brigade-blocks-addons'
					) }
					checked={ a.followPointer }
					onChange={ ( v ) => setAttributes( { followPointer: v } ) }
					__nextHasNoMarginBottom
				/>
				<ToggleControl
					label={ __( 'Show labels', 'brigade-blocks-addons' ) }
					checked={ a.showLabels }
					onChange={ ( v ) => setAttributes( { showLabels: v } ) }
					__nextHasNoMarginBottom
				/>
				{ a.showLabels &&
					SIDES.map( ( side ) => (
						<TextControl
							key={ side }
							label={
								side === 'before'
									? __(
											'Before label',
											'brigade-blocks-addons'
									  )
									: __(
											'After label',
											'brigade-blocks-addons'
									  )
							}
							value={ a[ `${ side }Label` ] }
							placeholder={ labelOf[ side ] }
							onChange={ ( v ) =>
								setAttributes( { [ `${ side }Label` ]: v } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) ) }
			</PanelBody>
		</InspectorControls>
	);

	if ( ! ready ) {
		return (
			<>
				{ inspector }
				<div { ...blockProps }>
					{ SIDES.map( ( side ) =>
						a[ `${ side }Url` ] ? (
							<figure
								key={ side }
								className="wpbb-ba-editor__chosen"
							>
								<img src={ a[ `${ side }Url` ] } alt="" />
								<figcaption>{ labelOf[ side ] }</figcaption>
							</figure>
						) : (
							<MediaPlaceholder
								key={ side }
								icon={ blockIcon( 'image' ).src }
								labels={ {
									title: labelOf[ side ],
									instructions:
										side === 'before'
											? __(
													'The image shown on the left (or top).',
													'brigade-blocks-addons'
											  )
											: __(
													'The image revealed on the right (or bottom).',
													'brigade-blocks-addons'
											  ),
								} }
								accept="image/*"
								allowedTypes={ [ 'image' ] }
								onSelect={ pick( side ) }
							/>
						)
					) }
				</div>
			</>
		);
	}

	return (
		<>
			{ inspector }
			<div { ...blockProps }>
				<div className="wpbb-ba__frame">
					<img
						className="wpbb-ba__img is-before"
						src={ a.beforeUrl }
						alt={ a.beforeAlt }
					/>
					<div className="wpbb-ba__after">
						<img
							className="wpbb-ba__img is-after"
							src={ a.afterUrl }
							alt={ a.afterAlt }
						/>
					</div>
					{ a.showLabels && (
						<>
							<span className="wpbb-ba__label is-before">
								{ a.beforeLabel || labelOf.before }
							</span>
							<span className="wpbb-ba__label is-after">
								{ a.afterLabel || labelOf.after }
							</span>
						</>
					) }
					<span className="wpbb-ba__handle" aria-hidden="true">
						<span className="wpbb-ba__knob"></span>
					</span>
				</div>
			</div>
		</>
	);
}
