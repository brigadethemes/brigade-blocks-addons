import { __, sprintf } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { cloneBlock, createBlock } from '@wordpress/blocks';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	RangeControl,
	TextControl,
	Button,
} from '@wordpress/components';
import CarouselPanel from '../../../shared/carousel-panel';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

const slideContent = ( heading, text, button ) => [
	[ 'core/heading', { level: 2, content: heading } ],
	[ 'core/paragraph', { content: text } ],
	[ 'core/buttons', {}, [ [ 'core/button', { text: button, url: '#' } ] ] ],
];

export const TEMPLATE = [
	[
		'wpbb/slide',
		{},
		slideContent(
			__( 'Build a site you are proud of', 'brigade-blocks-addons' ),
			__(
				'Every slide holds any blocks. Set its background image, colour and overlay in the Styles tab.',
				'brigade-blocks-addons'
			),
			__( 'Get started', 'brigade-blocks-addons' )
		),
	],
	[
		'wpbb/slide',
		{},
		slideContent(
			__( 'Design once, reuse everywhere', 'brigade-blocks-addons' ),
			__(
				'Add, duplicate and reorder slides from the bar below the slider.',
				'brigade-blocks-addons'
			),
			__( 'See examples', 'brigade-blocks-addons' )
		),
	],
	[
		'wpbb/slide',
		{},
		slideContent(
			__( 'Fast and accessible', 'brigade-blocks-addons' ),
			__(
				'Swipe, keyboard and screen-reader friendly; autoplay pauses on hover and respects reduced motion.',
				'brigade-blocks-addons'
			),
			__( 'Contact us', 'brigade-blocks-addons' )
		),
	],
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const a = attributes;
	const [ active, setActive ] = useState( 0 );

	const { slides, selectedChild } = useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const children = store.getBlocks( clientId );
			// Which slide contains the selection (so List View jumps to it)?
			const selected = store.getSelectedBlockClientId();
			let child = -1;
			if ( selected ) {
				const chain = [
					...store.getBlockParents( selected ),
					selected,
				];
				const at = chain.indexOf( clientId );
				if ( at !== -1 && chain[ at + 1 ] ) {
					child = children.findIndex(
						( b ) => b.clientId === chain[ at + 1 ]
					);
				}
			}
			return { slides: children, selectedChild: child };
		},
		[ clientId ]
	);
	const { insertBlock, selectBlock } = useDispatch( blockEditorStore );

	useEffect( () => {
		if ( selectedChild >= 0 ) {
			setActive( selectedChild );
		}
	}, [ selectedChild ] );

	const count = slides.length;
	const current = Math.min( active, Math.max( count - 1, 0 ) );
	const fade = a.effect === 'fade';

	const blockProps = useBlockProps( {
		className: `wpbb-slider is-effect-${ a.effect } is-controls-${
			a.controls
		}${ fade || a.perView === 1 ? ' is-single' : '' } is-editor`,
		style: {
			'--wpbb-slider-gap': `${ a.gap }px`,
			'--wpbb-slider-min-height': a.minHeight
				? `${ a.minHeight }px`
				: undefined,
		},
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpbb-slider__track' },
		{
			allowedBlocks: [ 'wpbb/slide' ],
			...legacyTemplate( TEMPLATE ),
			renderAppender: false,
		}
	);

	const go = ( i ) => setActive( ( i + count ) % Math.max( count, 1 ) );

	const addSlide = () => {
		const block = createBlock(
			'wpbb/slide',
			{},
			slideContent(
				__( 'New slide', 'brigade-blocks-addons' ),
				__( 'Add your content here.', 'brigade-blocks-addons' ),
				__( 'Learn more', 'brigade-blocks-addons' )
			).map( ( [ name, attrs, inner = [] ] ) =>
				createBlock(
					name,
					attrs,
					inner.map( ( [ n, at ] ) => createBlock( n, at ) )
				)
			)
		);
		insertBlock( block, count, clientId, false );
		setActive( count );
	};

	const duplicateSlide = () => {
		if ( ! slides[ current ] ) {
			return;
		}
		insertBlock(
			cloneBlock( slides[ current ] ),
			current + 1,
			clientId,
			false
		);
		setActive( current + 1 );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Slider', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Effect', 'brigade-blocks-addons' ) }
						value={ a.effect }
						options={ [
							{
								value: 'slide',
								label: __( 'Slide', 'brigade-blocks-addons' ),
							},
							{
								value: 'fade',
								label: __( 'Fade', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { effect: value } )
						}
					/>
					{ ! fade && (
						<>
							<RangeControl
								label={ __(
									'Slides at a time (desktop)',
									'brigade-blocks-addons'
								) }
								value={ a.perView }
								min={ 1 }
								max={ 4 }
								onChange={ ( v ) =>
									setAttributes( { perView: v ?? 1 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Slides at a time (tablet)',
									'brigade-blocks-addons'
								) }
								value={ a.perViewTablet }
								min={ 1 }
								max={ 3 }
								onChange={ ( v ) =>
									setAttributes( { perViewTablet: v ?? 1 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Slides at a time (mobile)',
									'brigade-blocks-addons'
								) }
								value={ a.perViewMobile }
								min={ 1 }
								max={ 2 }
								onChange={ ( v ) =>
									setAttributes( { perViewMobile: v ?? 1 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<RangeControl
								label={ __(
									'Space between slides (px)',
									'brigade-blocks-addons'
								) }
								value={ a.gap }
								min={ 0 }
								max={ 96 }
								onChange={ ( v ) =>
									setAttributes( { gap: v ?? 24 } )
								}
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<RangeControl
						label={ __(
							'Minimum height (px)',
							'brigade-blocks-addons'
						) }
						help={ __(
							'0 = as tall as the content. Slides always share the height of the tallest one.',
							'brigade-blocks-addons'
						) }
						value={ a.minHeight }
						min={ 0 }
						max={ 1200 }
						step={ 10 }
						onChange={ ( v ) =>
							setAttributes( { minHeight: v ?? 0 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __(
							'Minimum height on mobile (px)',
							'brigade-blocks-addons'
						) }
						help={ __(
							'0 = same as desktop.',
							'brigade-blocks-addons'
						) }
						value={ a.minHeightMobile }
						min={ 0 }
						max={ 1200 }
						step={ 10 }
						onChange={ ( v ) =>
							setAttributes( { minHeightMobile: v ?? 0 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __(
							'Arrows and dots',
							'brigade-blocks-addons'
						) }
						value={ a.controls }
						options={ [
							{
								value: 'overlay',
								label: __(
									'On the slides',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'below',
								label: __( 'Below', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { controls: value } )
						}
					/>
					<TextControl
						label={ __(
							'Name for screen readers',
							'brigade-blocks-addons'
						) }
						help={ __(
							'For example “Customer stories”. Empty uses “Slides”.',
							'brigade-blocks-addons'
						) }
						value={ a.label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<CarouselPanel
					attributes={ a }
					setAttributes={ setAttributes }
				/>
			</InspectorControls>
			<div { ...blockProps }>
				<div { ...innerBlocksProps } />
				{ /* The canvas shows one slide at a time; the page shows the chosen number. */ }
				<style>
					{ `#block-${ clientId } > .wpbb-slider__track > .wp-block-wpbb-slide:not(:nth-child(${
						current + 1
					})) { display: none; }` }
				</style>
				<div className="wpbb-slider__editor-bar">
					<Button
						icon="arrow-left-alt2"
						label={ __(
							'Previous slide',
							'brigade-blocks-addons'
						) }
						onClick={ () => go( current - 1 ) }
						disabled={ count < 2 }
						size="compact"
					/>
					<span className="wpbb-slider__editor-count">
						{ sprintf(
							/* translators: 1: current slide number, 2: number of slides */
							__( 'Slide %1$d of %2$d', 'brigade-blocks-addons' ),
							count ? current + 1 : 0,
							count
						) }
					</span>
					<Button
						icon="arrow-right-alt2"
						label={ __( 'Next slide', 'brigade-blocks-addons' ) }
						onClick={ () => go( current + 1 ) }
						disabled={ count < 2 }
						size="compact"
					/>
					<span className="wpbb-slider__editor-spacer" />
					<Button
						variant="secondary"
						icon="plus"
						onClick={ addSlide }
						size="compact"
					>
						{ __( 'Add slide', 'brigade-blocks-addons' ) }
					</Button>
					<Button
						variant="tertiary"
						onClick={ duplicateSlide }
						disabled={ ! count }
						size="compact"
					>
						{ __( 'Duplicate', 'brigade-blocks-addons' ) }
					</Button>
					{ count > 0 && ( isSelected || selectedChild >= 0 ) && (
						<Button
							variant="link"
							onClick={ () =>
								selectBlock( slides[ current ].clientId )
							}
						>
							{ __(
								'Edit this slide’s background',
								'brigade-blocks-addons'
							) }
						</Button>
					) }
				</div>
			</div>
		</>
	);
}
