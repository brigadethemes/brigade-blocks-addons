import { __, sprintf } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';
import { useSelect, useDispatch } from '@wordpress/data';
import { createBlock } from '@wordpress/blocks';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	RichText,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl, Button } from '@wordpress/components';
import { Icon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

export const TEMPLATE = [
	[
		'wpbb/tab',
		{ title: __( 'Strategy', 'brigade-blocks-addons' ) },
		[
			[
				'core/paragraph',
				{
					content: __(
						'Research, positioning and a roadmap your team can act on.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
	[
		'wpbb/tab',
		{ title: __( 'Design', 'brigade-blocks-addons' ) },
		[
			[
				'core/paragraph',
				{
					content: __(
						'Brand identity and interfaces built on a scalable system.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
	[
		'wpbb/tab',
		{ title: __( 'Development', 'brigade-blocks-addons' ) },
		[
			[
				'core/paragraph',
				{
					content: __(
						'Fast, accessible websites that are easy to maintain.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
];

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
} ) {
	const { variant, orientation, justify, defaultTab } = attributes;
	const [ active, setActive ] = useState( defaultTab || 0 );

	const { tabs, selectedChild } = useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const children = store.getBlocks( clientId );
			// Which tab contains the current selection (so List View / search jumps to it)?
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
			return { tabs: children, selectedChild: child };
		},
		[ clientId ]
	);
	const { updateBlockAttributes, insertBlock, selectBlock } =
		useDispatch( blockEditorStore );

	useEffect( () => {
		if ( selectedChild >= 0 ) {
			setActive( selectedChild );
		}
	}, [ selectedChild ] );

	const current = Math.min( active, Math.max( tabs.length - 1, 0 ) );

	const blockProps = useBlockProps( {
		className: `wpbb-tabs is-variant-${ variant } is-${ orientation } is-justify-${ justify }`,
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpbb-tabs__panels' },
		{
			allowedBlocks: [ 'wpbb/tab' ],
			...legacyTemplate( TEMPLATE ),
			renderAppender: false,
		}
	);

	const addTab = () => {
		const block = createBlock(
			'wpbb/tab',
			{
				title: sprintf(
					/* translators: %d: tab number */
					__( 'Tab %d', 'brigade-blocks-addons' ),
					tabs.length + 1
				),
			},
			[ createBlock( 'core/paragraph' ) ]
		);
		insertBlock( block, tabs.length, clientId, false );
		setActive( tabs.length );
	};

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Tabs', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ variant }
						options={ [
							{
								value: 'underline',
								label: __(
									'Underline',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'pills',
								label: __( 'Pills', 'brigade-blocks-addons' ),
							},
							{
								value: 'boxed',
								label: __( 'Boxed', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { variant: value } )
						}
					/>
					<Segmented
						label={ __( 'Orientation', 'brigade-blocks-addons' ) }
						value={ orientation }
						options={ [
							{
								value: 'horizontal',
								label: __(
									'Horizontal',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'vertical',
								label: __(
									'Vertical',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { orientation: value } )
						}
					/>
					{ orientation === 'horizontal' && (
						<Segmented
							label={ __(
								'Tab alignment',
								'brigade-blocks-addons'
							) }
							value={ justify }
							options={ [
								{
									value: 'left',
									label: __(
										'Start',
										'brigade-blocks-addons'
									),
								},
								{
									value: 'center',
									label: __(
										'Center',
										'brigade-blocks-addons'
									),
								},
								{
									value: 'stretch',
									label: __(
										'Fill',
										'brigade-blocks-addons'
									),
								},
							] }
							onChange={ ( value ) =>
								setAttributes( { justify: value } )
							}
						/>
					) }
					<SelectControl
						label={ __(
							'Open tab on load',
							'brigade-blocks-addons'
						) }
						value={ String( defaultTab ) }
						options={ tabs.map( ( tab, i ) => ( {
							value: String( i ),
							label:
								tab.attributes.title?.replace(
									/<[^>]+>/g,
									''
								) ||
								sprintf(
									/* translators: %d: tab number */
									__( 'Tab %d', 'brigade-blocks-addons' ),
									i + 1
								),
						} ) ) }
						onChange={ ( value ) =>
							setAttributes( {
								defaultTab: parseInt( value, 10 ) || 0,
							} )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div
					className="wpbb-tabs__list"
					role="tablist"
					aria-orientation={ orientation }
				>
					{ tabs.map( ( tab, i ) => (
						<div
							key={ tab.clientId }
							role="tab"
							tabIndex={ -1 }
							aria-selected={ i === current }
							className={ `wpbb-tabs__tab${
								i === current ? ' is-active' : ''
							}` }
							onClick={ () => setActive( i ) }
							onKeyDown={ () => {} }
						>
							{ !! tab.attributes.icon && (
								<Icon
									name={ tab.attributes.icon }
									size={ 18 }
								/>
							) }
							<RichText
								tagName="span"
								value={ tab.attributes.title }
								onChange={ ( value ) =>
									updateBlockAttributes( tab.clientId, {
										title: value,
									} )
								}
								placeholder={ __(
									'Tab title',
									'brigade-blocks-addons'
								) }
								allowedFormats={ [] }
								onFocus={ () => setActive( i ) }
							/>
						</div>
					) ) }
					<Button
						className="wpbb-tabs__add"
						icon="plus"
						label={ __( 'Add tab', 'brigade-blocks-addons' ) }
						onClick={ addTab }
					/>
				</div>
				<div { ...innerBlocksProps } />
				{ /* Show only the active panel on the canvas. */ }
				<style>
					{ `#block-${ clientId } > .wpbb-tabs__panels > .wp-block-wpbb-tab:not(:nth-child(${
						current + 1
					})) { display: none; }` }
				</style>
				{ tabs.length > 0 && ( isSelected || selectedChild >= 0 ) && (
					<Button
						className="wpbb-tabs__select-panel"
						variant="link"
						onClick={ () =>
							selectBlock( tabs[ current ].clientId )
						}
					>
						{ __(
							'Select this tab’s settings',
							'brigade-blocks-addons'
						) }
					</Button>
				) }
			</div>
		</>
	);
}
