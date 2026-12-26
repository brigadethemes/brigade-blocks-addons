import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import { blockIcon, IconPicker } from '../../../shared/icons';
import './style.scss';

// One empty list for every render, so a component is not redrawn while data loads.
const NONE = [];

const FIELDS = [
	{ label: __( 'Title', 'brigade-blocks-addons' ), value: 'title' },
	{ label: __( 'Excerpt', 'brigade-blocks-addons' ), value: 'excerpt' },
	{ label: __( 'Publish date', 'brigade-blocks-addons' ), value: 'date' },
	{
		label: __( 'Last modified date', 'brigade-blocks-addons' ),
		value: 'modified',
	},
	{ label: __( 'Author name', 'brigade-blocks-addons' ), value: 'author' },
	{
		label: __( 'Terms (categories, tags…)', 'brigade-blocks-addons' ),
		value: 'terms',
	},
	{
		label: __( 'Comment count', 'brigade-blocks-addons' ),
		value: 'comments',
	},
	{
		label: __( 'Reading time', 'brigade-blocks-addons' ),
		value: 'reading-time',
	},
	{
		label: __( 'Custom field (post meta)', 'brigade-blocks-addons' ),
		value: 'meta',
	},
];

function Edit( { attributes: a, setAttributes, context } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const taxonomies = useSelect(
		// Only look taxonomies up when they are needed (some post types have none).
		( select ) =>
			a.field === 'terms'
				? select( coreStore ).getTaxonomies( {
						type: context.postType || 'post',
						per_page: -1,
						context: 'view',
				  } ) || NONE
				: NONE,
		[ context.postType, a.field ]
	);
	const isDate = a.field === 'date' || a.field === 'modified';

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ a.textAlign }
					onChange={ ( v ) =>
						setAttributes( { textAlign: v || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Field', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Show', 'brigade-blocks-addons' ) }
						value={ a.field }
						options={ FIELDS }
						onChange={ set( 'field' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.field === 'terms' && (
						<SelectControl
							label={ __( 'Taxonomy', 'brigade-blocks-addons' ) }
							value={ a.taxonomy }
							options={ taxonomies.map( ( t ) => ( {
								label: t.name,
								value: t.slug,
							} ) ) }
							onChange={ set( 'taxonomy' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					{ a.field === 'meta' && (
						<TextControl
							label={ __( 'Meta key', 'brigade-blocks-addons' ) }
							help={ __(
								'The custom field name, e.g. "price". Protected keys (starting with _) are never shown.',
								'brigade-blocks-addons'
							) }
							value={ a.metaKey }
							onChange={ ( v ) =>
								setAttributes( {
									metaKey: v.replace( /[^A-Za-z0-9_-]/g, '' ),
								} )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					{ isDate && (
						<TextControl
							label={ __(
								'Date format',
								'brigade-blocks-addons'
							) }
							help={ __(
								'PHP date format, e.g. "F j, Y". Leave empty for the site default.',
								'brigade-blocks-addons'
							) }
							value={ a.dateFormat }
							onChange={ set( 'dateFormat' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<SelectControl
						label={ __( 'HTML tag', 'brigade-blocks-addons' ) }
						value={ a.tagName }
						options={ [
							'p',
							'span',
							'div',
							'h1',
							'h2',
							'h3',
							'h4',
							'h5',
							'h6',
						].map( ( t ) => ( {
							label: t.toUpperCase(),
							value: t,
						} ) ) }
						onChange={ set( 'tagName' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.field !== 'terms' && (
						<ToggleControl
							label={ __(
								'Link to the post',
								'brigade-blocks-addons'
							) }
							checked={ a.linkToPost }
							onChange={ set( 'linkToPost' ) }
							__nextHasNoMarginBottom
						/>
					) }
				</PanelBody>
				<PanelBody
					title={ __( 'Before & after', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<IconPicker
						label={ __( 'Icon', 'brigade-blocks-addons' ) }
						value={ a.icon }
						allowNone
						onChange={ set( 'icon' ) }
					/>
					<div className="wpbb-inline-fields">
						<TextControl
							label={ __( 'Prefix', 'brigade-blocks-addons' ) }
							value={ a.prefix }
							onChange={ set( 'prefix' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
						<TextControl
							label={ __( 'Suffix', 'brigade-blocks-addons' ) }
							value={ a.suffix }
							onChange={ set( 'suffix' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					</div>
					<TextControl
						label={ __( 'Fallback text', 'brigade-blocks-addons' ) }
						help={ __(
							'Shown when the field is empty. Leave empty to hide the block.',
							'brigade-blocks-addons'
						) }
						value={ a.fallback }
						onChange={ set( 'fallback' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...useBlockProps() }>
				<Disabled>
					<ServerSideRender
						block="wpbb/dynamic-content"
						attributes={ a }
						urlQueryArgs={
							context.postId
								? { post_id: context.postId }
								: undefined
						}
						skipBlockSupportAttributes
						EmptyResponsePlaceholder={ () => (
							<p className="wpbb-editor-placeholder">
								{ __(
									'Dynamic Content — this field is empty for the current post.',
									'brigade-blocks-addons'
								) }
							</p>
						) }
					/>
				</Disabled>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'code' ),
	edit: Edit,
	save: () => null,
} );
