import { __, sprintf } from '@wordpress/i18n';
import {
	registerBlockType,
	createBlock,
	store as blocksStore,
} from '@wordpress/blocks';
import { useSelect, useDispatch } from '@wordpress/data';
import {
	InnerBlocks,
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	BlockControls,
	__experimentalBlockVariationPicker as BlockVariationPicker,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToolbarGroup,
	ToolbarItem,
} from '@wordpress/components';
import metadata from './block.json';
import variations from './variations';
import { blockIcon } from '../../../shared/icons';
import './style.scss';
import './editor.scss';

const TAGS = [
	'div',
	'section',
	'article',
	'aside',
	'header',
	'footer',
	'main',
	'nav',
];

/**
 * Desktop value of a layout prop from the style attribute.
 * @param {Object} style
 * @param {string} prop
 */
const layoutValue = ( style, prop ) =>
	style?.t?.root?.normal?.desktop?.[ prop ];

/**
 * Short layout summary shown in the toolbar while the container is selected.
 * @param {Object} attributes
 */
function summary( attributes ) {
	const { layoutType, contentWidth, wpbbStyle } = attributes;
	const parts = [];
	if ( layoutType === 'grid' ) {
		const cols = layoutValue( wpbbStyle, 'gridColumns' ) || 3;
		parts.push(
			/* translators: %d: number of grid columns */
			sprintf( __( 'Grid · %d cols', 'brigade-blocks-addons' ), cols )
		);
	} else if ( layoutType === 'flex' ) {
		const dir = layoutValue( wpbbStyle, 'flexDirection' ) || 'column';
		parts.push(
			{
				row: __( 'Flex · Row', 'brigade-blocks-addons' ),
				column: __( 'Flex · Column', 'brigade-blocks-addons' ),
				'row-reverse': __(
					'Flex · Row reverse',
					'brigade-blocks-addons'
				),
				'column-reverse': __(
					'Flex · Column reverse',
					'brigade-blocks-addons'
				),
			}[ dir ]
		);
	} else {
		parts.push( __( 'Flow', 'brigade-blocks-addons' ) );
	}
	parts.push(
		contentWidth === 'boxed'
			? __( 'Boxed', 'brigade-blocks-addons' )
			: __( 'Full width', 'brigade-blocks-addons' )
	);
	return parts.join( ' · ' );
}

function Placeholder( { clientId, name, setAttributes } ) {
	const { replaceInnerBlocks } = useDispatch( blockEditorStore );
	const blockVariations = useSelect(
		( select ) => select( blocksStore ).getBlockVariations( name, 'block' ),
		[ name ]
	);
	const blockProps = useBlockProps();
	return (
		<div { ...blockProps }>
			<BlockVariationPicker
				icon={ blockIcon( 'layout' ).src }
				label={ __( 'Container', 'brigade-blocks-addons' ) }
				instructions={ __(
					'Choose a layout to start with. Everything stays editable afterwards.',
					'brigade-blocks-addons'
				) }
				variations={ blockVariations }
				allowSkip
				onSelect={ ( variation = blockVariations[ 0 ] ) => {
					if ( ! variation ) {
						setAttributes( { layoutType: 'flex' } );
						return;
					}
					setAttributes( {
						layoutType: 'flex',
						...variation.attributes,
					} );
					if ( variation.innerBlocks?.length ) {
						replaceInnerBlocks(
							clientId,
							variation.innerBlocks.map( ( [ n, a, inner ] ) =>
								createBlock( n, a, inner )
							),
							true
						);
					}
				} }
			/>
		</div>
	);
}

function ContainerEdit( props ) {
	const { attributes, setAttributes, clientId, isSelected } = props;
	const { tagName, layoutType, contentWidth, wpbbStyle } = attributes;
	const { hasChildren, isNested } = useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const parents = store.getBlockParentsByBlockName(
				clientId,
				metadata.name
			);
			return {
				hasChildren: store.getBlockCount( clientId ) > 0,
				isNested: parents.length > 0,
			};
		},
		[ clientId ]
	);
	const boxed = contentWidth === 'boxed';
	const classes = [
		'wpbb-container',
		layoutType && `wpbb-container--${ layoutType }`,
		boxed && 'wpbb-container--boxed',
		isNested && 'wpbb-container--nested',
		! hasChildren && 'wpbb-container--empty',
	].filter( Boolean );
	const blockProps = useBlockProps( { className: classes.join( ' ' ) } );
	const direction = layoutValue( wpbbStyle, 'flexDirection' ) || 'column';
	const innerOptions = {
		renderAppender: hasChildren
			? InnerBlocks.DefaultBlockAppender
			: InnerBlocks.ButtonBlockAppender,
		orientation:
			layoutType === 'flex' && direction.startsWith( 'row' )
				? 'horizontal'
				: 'vertical',
	};
	const innerBlocksProps = useInnerBlocksProps(
		boxed ? { className: 'wpbb-container__inner' } : blockProps,
		innerOptions
	);
	const Tag = TAGS.includes( tagName ) ? tagName : 'div';

	return (
		<>
			<InspectorControls group="advanced">
				<SelectControl
					label={ __( 'HTML element', 'brigade-blocks-addons' ) }
					help={ __(
						'Use a semantic element (section, header, nav…) when it describes the content.',
						'brigade-blocks-addons'
					) }
					value={ tagName }
					options={ TAGS.map( ( t ) => ( {
						label: `<${ t }>`,
						value: t,
					} ) ) }
					onChange={ ( value ) =>
						setAttributes( { tagName: value } )
					}
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			</InspectorControls>
			<InspectorControls>
				<PanelBody title={ __( 'Container', 'brigade-blocks-addons' ) }>
					<p className="components-base-control__help">
						{ __(
							'Layout, sizing, spacing, background, border, position and per-device settings are in the Styles tab.',
							'brigade-blocks-addons'
						) }
					</p>
				</PanelBody>
			</InspectorControls>
			{ isSelected && (
				<BlockControls group="other">
					<ToolbarGroup>
						<ToolbarItem>
							{ () => (
								<span className="wpbb-container-summary">
									{ summary( attributes ) }
								</span>
							) }
						</ToolbarItem>
					</ToolbarGroup>
				</BlockControls>
			) }
			{ boxed ? (
				<Tag { ...blockProps }>
					<div { ...innerBlocksProps } />
				</Tag>
			) : (
				<Tag { ...innerBlocksProps } />
			) }
		</>
	);
}

function Edit( props ) {
	const { clientId, attributes } = props;
	const hasChildren = useSelect(
		( select ) => select( blockEditorStore ).getBlockCount( clientId ) > 0,
		[ clientId ]
	);
	// A new container (no layout chosen, nothing inside) starts with the preset picker.
	// Containers saved before layout types existed keep their content and flow layout.
	if (
		! attributes.layoutType &&
		! hasChildren &&
		attributes.contentWidth !== 'boxed'
	) {
		return <Placeholder { ...props } name={ metadata.name } />;
	}
	return <ContainerEdit { ...props } />;
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'layout' ),
	variations,
	edit: Edit,
	save: () => <InnerBlocks.Content />,
} );
