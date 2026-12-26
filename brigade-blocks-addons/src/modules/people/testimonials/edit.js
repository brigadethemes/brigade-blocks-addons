import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	ToggleControl,
	TextareaControl,
	TextControl,
	Button,
	BaseControl,
} from '@wordpress/components';
import { Icon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import Repeater from '../../../shared/repeater';
import CarouselPanel from '../../../shared/carousel-panel';

const NEW_ITEM = () => ( {
	quote: '',
	name: '',
	role: '',
	id: 0,
	url: '',
	rating: 5,
} );

function Stars( { value } ) {
	return (
		<p className="wpbb-testimonial__rating">
			<span className="wpbb-testimonial__stars" aria-hidden="true">
				{ [ 1, 2, 3, 4, 5 ].map( ( n ) => (
					<span
						key={ n }
						className={ n <= value ? 'is-filled' : 'is-empty' }
					>
						<Icon
							name="star"
							size={ 18 }
							className={ n <= value ? 'is-filled' : 'is-empty' }
						/>
					</span>
				) ) }
			</span>
		</p>
	);
}

function QuoteMark() {
	return (
		<svg
			className="wpbb-testimonial__mark"
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			width="32"
			height="32"
			fill="currentColor"
			aria-hidden="true"
			focusable="false"
		>
			<path d="M3 18v-5.5C3 8.9 4.9 6.3 8.6 5l.9 1.6C7.4 7.6 6.4 9 6.3 11H9v7H3zm11 0v-5.5c0-3.6 1.9-6.2 5.6-7.5l.9 1.6c-2.1 1-3.1 2.4-3.2 4.4H20v7h-6z" />
		</svg>
	);
}

export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const updateItem = ( index, patch ) =>
		setAttributes( {
			items: a.items.map( ( item, i ) =>
				i === index ? { ...item, ...patch } : item
			),
		} );

	const blockProps = useBlockProps( {
		className: [
			'wpbb-testimonials',
			'is-layout-grid',
			`is-style-${ a.cardStyle }`,
			`has-text-align-${ a.textAlign }`,
		].join( ' ' ),
		style: {
			'--wpbb-cols': a.columns,
			'--wpbb-cols-t': a.columnsTablet,
			'--wpbb-cols-m': a.columnsMobile,
			'--wpbb-gap': `${ a.gap }px`,
		},
	} );

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ a.textAlign }
					alignmentControls={ [
						{
							align: 'left',
							title: __( 'Align left', 'brigade-blocks-addons' ),
							icon: 'editor-alignleft',
						},
						{
							align: 'center',
							title: __(
								'Align center',
								'brigade-blocks-addons'
							),
							icon: 'editor-aligncenter',
						},
					] }
					onChange={ ( value ) =>
						setAttributes( { textAlign: value || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody
					title={ __( 'Testimonials', 'brigade-blocks-addons' ) }
				>
					<Repeater
						items={ a.items }
						onChange={ set( 'items' ) }
						newItem={ NEW_ITEM }
						itemLabel={ ( item, i ) =>
							item.name ||
							sprintf(
								/* translators: %d: testimonial number */
								__( 'Testimonial %d', 'brigade-blocks-addons' ),
								i + 1
							)
						}
						addLabel={ __(
							'Add testimonial',
							'brigade-blocks-addons'
						) }
						renderItem={ ( item, update ) => (
							<>
								<TextareaControl
									label={ __(
										'Quote',
										'brigade-blocks-addons'
									) }
									value={ item.quote }
									onChange={ ( quote ) =>
										update( { quote } )
									}
									__nextHasNoMarginBottom
								/>
								<TextControl
									label={ __(
										'Name',
										'brigade-blocks-addons'
									) }
									value={ item.name }
									onChange={ ( name ) => update( { name } ) }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
								<TextControl
									label={ __(
										'Role or company',
										'brigade-blocks-addons'
									) }
									value={ item.role }
									onChange={ ( role ) => update( { role } ) }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
								<div className="wpbb-field">
									<BaseControl.VisualLabel>
										{ __(
											'Photo',
											'brigade-blocks-addons'
										) }
									</BaseControl.VisualLabel>
									<div className="wpbb-testimonials__photo-row">
										{ !! item.url && (
											<img
												src={ item.url }
												alt=""
												width="40"
												height="40"
											/>
										) }
										<MediaUploadCheck>
											<MediaUpload
												onSelect={ ( media ) =>
													update( {
														id: media.id,
														url:
															media.sizes
																?.thumbnail
																?.url ||
															media.url,
													} )
												}
												allowedTypes={ [ 'image' ] }
												value={ item.id }
												render={ ( { open } ) => (
													<Button
														variant="secondary"
														size="compact"
														onClick={ open }
													>
														{ item.url
															? __(
																	'Replace',
																	'brigade-blocks-addons'
															  )
															: __(
																	'Choose photo',
																	'brigade-blocks-addons'
															  ) }
													</Button>
												) }
											/>
										</MediaUploadCheck>
										{ !! item.url && (
											<Button
												variant="tertiary"
												size="compact"
												isDestructive
												onClick={ () =>
													update( { id: 0, url: '' } )
												}
											>
												{ __(
													'Remove',
													'brigade-blocks-addons'
												) }
											</Button>
										) }
									</div>
								</div>
								<RangeControl
									label={ __(
										'Rating (stars)',
										'brigade-blocks-addons'
									) }
									help={ __(
										'0 hides the stars for this testimonial.',
										'brigade-blocks-addons'
									) }
									value={ item.rating }
									min={ 0 }
									max={ 5 }
									onChange={ ( rating ) =>
										update( { rating: rating ?? 5 } )
									}
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
							</>
						) }
					/>
				</PanelBody>
				<PanelBody title={ __( 'Layout', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ a.layout }
						options={ [
							{
								value: 'grid',
								label: __( 'Grid', 'brigade-blocks-addons' ),
							},
							{
								value: 'carousel',
								label: __(
									'Carousel',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ set( 'layout' ) }
					/>
					<RangeControl
						label={
							a.layout === 'carousel'
								? __(
										'Visible at once (desktop)',
										'brigade-blocks-addons'
								  )
								: __(
										'Columns (desktop)',
										'brigade-blocks-addons'
								  )
						}
						value={ a.columns }
						min={ 1 }
						max={ 4 }
						onChange={ ( v ) =>
							setAttributes( { columns: v || 3 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Tablet', 'brigade-blocks-addons' ) }
						value={ a.columnsTablet }
						min={ 1 }
						max={ 3 }
						onChange={ ( v ) =>
							setAttributes( { columnsTablet: v || 2 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Mobile', 'brigade-blocks-addons' ) }
						value={ a.columnsMobile }
						min={ 1 }
						max={ 2 }
						onChange={ ( v ) =>
							setAttributes( { columnsMobile: v || 1 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Spacing (px)', 'brigade-blocks-addons' ) }
						value={ a.gap }
						min={ 0 }
						max={ 80 }
						onChange={ ( v ) => setAttributes( { gap: v ?? 24 } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __( 'Cards', 'brigade-blocks-addons' ) }
						value={ a.cardStyle }
						options={ [
							{
								value: 'card',
								label: __( 'Card', 'brigade-blocks-addons' ),
							},
							{
								value: 'tint',
								label: __( 'Tint', 'brigade-blocks-addons' ),
							},
							{
								value: 'plain',
								label: __( 'Plain', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ set( 'cardStyle' ) }
					/>
					<ToggleControl
						label={ __( 'Star rating', 'brigade-blocks-addons' ) }
						checked={ a.showRating }
						onChange={ set( 'showRating' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Photos', 'brigade-blocks-addons' ) }
						checked={ a.showAvatar }
						onChange={ set( 'showAvatar' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Quote mark', 'brigade-blocks-addons' ) }
						checked={ a.showQuoteIcon }
						onChange={ set( 'showQuoteIcon' ) }
						__nextHasNoMarginBottom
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
				<div className="wpbb-testimonials__items">
					{ a.items.map( ( item, i ) => (
						<figure className="wpbb-testimonial" key={ i }>
							{ a.showQuoteIcon && <QuoteMark /> }
							{ a.showRating && item.rating > 0 && (
								<Stars value={ item.rating } />
							) }
							<RichText
								tagName="p"
								className="wpbb-testimonial__quote"
								value={ item.quote }
								onChange={ ( quote ) =>
									updateItem( i, { quote } )
								}
								placeholder={ __(
									'What did they say about you?',
									'brigade-blocks-addons'
								) }
								allowedFormats={ [
									'core/bold',
									'core/italic',
								] }
							/>
							<figcaption className="wpbb-testimonial__author">
								{ a.showAvatar && !! item.url && (
									<img
										className="wpbb-testimonial__avatar"
										src={ item.url }
										alt=""
									/>
								) }
								<span className="wpbb-testimonial__who">
									<RichText
										tagName="span"
										className="wpbb-testimonial__name"
										value={ item.name }
										onChange={ ( name ) =>
											updateItem( i, { name } )
										}
										placeholder={ __(
											'Name',
											'brigade-blocks-addons'
										) }
										allowedFormats={ [] }
									/>
									<RichText
										tagName="span"
										className="wpbb-testimonial__role"
										value={ item.role }
										onChange={ ( role ) =>
											updateItem( i, { role } )
										}
										placeholder={ __(
											'Role or company',
											'brigade-blocks-addons'
										) }
										allowedFormats={ [] }
									/>
								</span>
							</figcaption>
						</figure>
					) ) }
				</div>
				{ a.layout === 'carousel' && (
					<p className="wpbb-testimonials__note">
						{ __(
							'Shown as a grid while editing; on the site it scrolls as a carousel.',
							'brigade-blocks-addons'
						) }
					</p>
				) }
			</div>
		</>
	);
}
