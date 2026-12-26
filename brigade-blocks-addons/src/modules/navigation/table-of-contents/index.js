import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { useMemo } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import {
	useBlockProps,
	InspectorControls,
	RichText,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import './style.scss';

const plain = ( value ) => {
	const html =
		typeof value === 'string' ? value : value?.toHTMLString?.() ?? '';
	const doc = new window.DOMParser().parseFromString( html, 'text/html' );
	return ( doc.body.textContent || '' ).replace( /\s+/g, ' ' ).trim();
};

// Headings of the post being edited, in document order (live: the list follows
// your edits). The site uses the same blocks: core Heading and Brigade Heading.
function collect( blocks, out ) {
	blocks.forEach( ( block ) => {
		if ( block.name === 'core/heading' || block.name === 'wpbb/heading' ) {
			const text = plain( block.attributes.content );
			if ( text ) {
				out.push( { level: block.attributes.level || 2, text } );
			}
		}
		if ( block.innerBlocks?.length ) {
			collect( block.innerBlocks, out );
		}
	} );
	return out;
}

function nest( list ) {
	const root = { level: 0, children: [] };
	const stack = [ root ];
	list.forEach( ( item ) => {
		const node = { ...item, children: [] };
		while (
			stack.length > 1 &&
			stack[ stack.length - 1 ].level >= node.level
		) {
			stack.pop();
		}
		stack[ stack.length - 1 ].children.push( node );
		stack.push( node );
	} );
	return root.children;
}

function List( { items, tag: Tag } ) {
	return (
		<Tag className="wpbb-toc__list">
			{ items.map( ( item, i ) => (
				<li className="wpbb-toc__item" key={ i }>
					<span className="wpbb-toc__link">{ item.text }</span>
					{ item.children.length > 0 && (
						<List items={ item.children } tag={ Tag } />
					) }
				</li>
			) ) }
		</Tag>
	);
}

function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blocks = useSelect(
		( select ) => select( blockEditorStore ).getBlocks(),
		[]
	);
	const headings = useMemo( () => collect( blocks, [] ), [ blocks ] ).filter(
		( h ) =>
			h.level >= a.minLevel &&
			h.level <= Math.max( a.minLevel, a.maxLevel )
	);
	const tag = a.listStyle === 'numbered' ? 'ol' : 'ul';

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Contents', 'brigade-blocks-addons' ) }>
					<RangeControl
						label={ __(
							'Highest heading level',
							'brigade-blocks-addons'
						) }
						help={ __(
							'2 means H2 — the usual top-level section heading.',
							'brigade-blocks-addons'
						) }
						value={ a.minLevel }
						min={ 1 }
						max={ 6 }
						onChange={ ( v ) =>
							setAttributes( {
								minLevel: v || 2,
								maxLevel: Math.max( v || 2, a.maxLevel ),
							} )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __(
							'Deepest heading level',
							'brigade-blocks-addons'
						) }
						value={ a.maxLevel }
						min={ a.minLevel }
						max={ 6 }
						onChange={ ( v ) =>
							setAttributes( { maxLevel: v || a.minLevel } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __( 'List', 'brigade-blocks-addons' ) }
						value={ a.listStyle }
						options={ [
							{
								value: 'numbered',
								label: __( 'Numbers', 'brigade-blocks-addons' ),
							},
							{
								value: 'bullets',
								label: __( 'Bullets', 'brigade-blocks-addons' ),
							},
							{
								value: 'plain',
								label: __( 'Plain', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ set( 'listStyle' ) }
					/>
					<Segmented
						label={ __( 'Box', 'brigade-blocks-addons' ) }
						value={ a.boxStyle }
						options={ [
							{
								value: 'tint',
								label: __( 'Tint', 'brigade-blocks-addons' ),
							},
							{
								value: 'card',
								label: __( 'Card', 'brigade-blocks-addons' ),
							},
							{
								value: 'plain',
								label: __( 'Plain', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ set( 'boxStyle' ) }
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Behaviour', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __( 'Show title', 'brigade-blocks-addons' ) }
						checked={ a.showTitle || a.collapsible }
						disabled={ a.collapsible }
						help={
							a.collapsible
								? __(
										'A collapsible list always shows its title: it is the button that opens it.',
										'brigade-blocks-addons'
								  )
								: undefined
						}
						onChange={ set( 'showTitle' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Collapsible', 'brigade-blocks-addons' ) }
						checked={ a.collapsible }
						onChange={ set( 'collapsible' ) }
						__nextHasNoMarginBottom
					/>
					{ a.collapsible && (
						<ToggleControl
							label={ __(
								'Start collapsed',
								'brigade-blocks-addons'
							) }
							checked={ a.startCollapsed }
							onChange={ set( 'startCollapsed' ) }
							__nextHasNoMarginBottom
						/>
					) }
					<ToggleControl
						label={ __(
							'Highlight the section being read',
							'brigade-blocks-addons'
						) }
						checked={ a.highlight }
						onChange={ set( 'highlight' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<nav
				{ ...useBlockProps( {
					className: `wpbb-toc is-list-${ a.listStyle } is-style-${ a.boxStyle }`,
				} ) }
			>
				{ ( a.showTitle || a.collapsible ) && (
					<RichText
						tagName="p"
						className="wpbb-toc__title"
						value={ a.title }
						onChange={ set( 'title' ) }
						placeholder={ __(
							'Contents',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [] }
						withoutInteractiveFormatting
					/>
				) }
				{ headings.length ? (
					<List items={ nest( headings ) } tag={ tag } />
				) : (
					<p className="wpbb-toc__empty">
						{ __(
							'Add headings to your post and they appear here. (In a template, the list shows the headings of the page being viewed.)',
							'brigade-blocks-addons'
						) }
					</p>
				) }
			</nav>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'menu' ),
	edit: Edit,
	save: () => null,
} );
