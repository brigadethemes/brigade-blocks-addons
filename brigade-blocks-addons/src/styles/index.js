/**
 * Brigade Blocks — style system (editor).
 *
 * For every block that declares `supports.wpbbStyle` in block.json:
 * - adds the style inspector to the Styles tab;
 * - previews the compiled CSS live in the editor canvas (scoped to the block);
 * - while a hover/focus/active state is being edited, shows that state on the canvas;
 * - converts values saved by the core supports the block used before (spacing, color,
 *   typography) into the style attribute, without marking the post as changed.
 *
 * Any other block placed directly inside a Brigade Blocks Container gets a "Flex item"
 * panel (grow, shrink, basis, order, align self, width) and responsive visibility.
 */
import { __ } from '@wordpress/i18n';
import { addFilter } from '@wordpress/hooks';
import { createHigherOrderComponent } from '@wordpress/compose';
import { getBlockSupport } from '@wordpress/blocks';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { useDispatch, useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import StyleInspector from './inspector';
import {
	targets as buildTargets,
	sanitize,
	rules,
	toCss,
	hasOverlay,
} from './compiler';
import { useDevice, compileSupport } from './utils';
import './editor.scss';

const supportOf = ( name ) => {
	const support = getBlockSupport( name, 'wpbbStyle' );
	return support && typeof support === 'object' ? support : null;
};

const scopeClass = ( clientId ) => `wpbb-e-${ clientId }`;

const CONTAINERS = [ 'wpbb/container' ];

/** What a block that doesn't use the engine may set inside a container. */
const FOREIGN_SUPPORT = {
	root: {
		label: __( 'Block', 'brigade-blocks-addons' ),
		groups: [ 'child', 'dimensions', 'visibility' ],
	},
};

/**
 * Whether the block sits directly inside a Brigade Blocks container.
 * @param {string} clientId
 */
function useInContainer( clientId ) {
	return useSelect(
		( select ) => {
			const store = select( blockEditorStore );
			const parent = store.getBlockRootClientId( clientId );
			return (
				!! parent && CONTAINERS.includes( store.getBlockName( parent ) )
			);
		},
		[ clientId ]
	);
}

// Every block may carry the style attribute (container-child settings), mirroring
// Support::add_attributes() in PHP.
addFilter( 'blocks.registerBlockType', 'wpbb/style-attribute', ( settings ) =>
	settings.attributes?.wpbbStyle
		? settings
		: {
				...settings,
				attributes: {
					...settings.attributes,
					wpbbStyle: { type: 'object' },
				},
		  }
);

/** Find the document(s) the canvas renders in (iframe or not). */
function canvasDocument() {
	const iframe = document.querySelector( 'iframe[name="editor-canvas"]' );
	return iframe?.contentDocument || document;
}

/**
 * Keep a <style> element with this block's CSS in the canvas <head>.
 * @param {string} id
 * @param {string} css
 * @param {Array}  deps
 */
function useCanvasStyle( id, css, deps ) {
	useEffect( () => {
		const doc = canvasDocument();
		let el = doc.getElementById( id );
		if ( ! css ) {
			el?.remove();
			return undefined;
		}
		if ( ! el ) {
			el = doc.createElement( 'style' );
			el.id = id;
			doc.head.appendChild( el );
		}
		el.textContent = css;
		return () => {
			// On unmount or when the canvas document changes (device preview), clean up.
			el?.remove();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ id, css, ...deps ] );
}

/**
 * Mirror of Support::legacy_props() in PHP.
 * @param {Object} attrs
 */
function legacyProps( attrs ) {
	const props = {};
	const style = attrs.style || {};
	[ 'margin', 'padding' ].forEach( ( box ) => {
		if (
			style.spacing?.[ box ] &&
			typeof style.spacing[ box ] === 'object'
		) {
			props[ box ] = style.spacing[ box ];
		}
	} );
	if ( attrs.textColor ) {
		props.color = `var(--wp--preset--color--${ attrs.textColor })`;
	} else if ( style.color?.text ) {
		props.color = style.color.text;
	}
	if ( attrs.backgroundColor ) {
		props.background = {
			type: 'color',
			color: `var(--wp--preset--color--${ attrs.backgroundColor })`,
		};
	} else if ( style.color?.background ) {
		props.background = { type: 'color', color: style.color.background };
	}
	if ( attrs.gradient ) {
		props.background = {
			type: 'gradient',
			gradient: `var(--wp--preset--gradient--${ attrs.gradient })`,
		};
	} else if ( style.color?.gradient ) {
		props.background = { type: 'gradient', gradient: style.color.gradient };
	}
	if ( style.elements?.link?.color?.text ) {
		props.linkColor = style.elements.link.color.text;
	}
	if ( attrs.fontSize ) {
		props.fontSize = `var(--wp--preset--font-size--${ attrs.fontSize })`;
	} else if ( style.typography?.fontSize ) {
		props.fontSize = style.typography.fontSize;
	}
	if ( style.typography?.lineHeight ) {
		props.lineHeight = style.typography.lineHeight;
	}
	if ( attrs.fontFamily ) {
		props.fontFamily = `var(--wp--preset--font-family--${ attrs.fontFamily })`;
	}
	return props;
}

const withStyleSystem = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		const support = supportOf( props.name );
		if ( ! support ) {
			return <ForeignBlockEdit BlockEdit={ BlockEdit } { ...props } />;
		}
		return (
			<StyledBlockEdit
				BlockEdit={ BlockEdit }
				support={ support }
				{ ...props }
			/>
		);
	},
	'withWpbbStyleSystem'
);

/**
 * A block without the engine: only gets settings while inside a container.
 * @param {Object}   root0
 * @param {Function} root0.BlockEdit
 */
function ForeignBlockEdit( { BlockEdit, ...props } ) {
	const inContainer = useInContainer( props.clientId );
	if ( ! inContainer && ! props.attributes?.wpbbStyle ) {
		return <BlockEdit { ...props } />;
	}
	return (
		<StyledBlockEdit
			BlockEdit={ BlockEdit }
			support={ FOREIGN_SUPPORT }
			foreign
			inContainer={ inContainer }
			{ ...props }
		/>
	);
}

function StyledBlockEdit( {
	BlockEdit,
	support,
	foreign = false,
	inContainer: knownInContainer,
	...props
} ) {
	const { attributes, setAttributes, clientId, isSelected } = props;
	const detectedInContainer = useInContainer( clientId );
	const inContainer = knownInContainer ?? detectedInContainer;
	const style = attributes.wpbbStyle;
	const [ editing, setEditing ] = useState( null );
	const [ device ] = useDevice();
	const { __unstableMarkNextChangeAsNotPersistent: markNotPersistent } =
		useDispatch( blockEditorStore );

	// One-time conversion of legacy core-support values (only for blocks that replaced
	// core supports with the engine — never for other blocks).
	useEffect( () => {
		if ( foreign ) {
			return;
		}
		const legacy = legacyProps( attributes );
		if ( ! Object.keys( legacy ).length ) {
			return;
		}
		const current = style?.t?.root?.normal?.desktop || {};
		const next = structuredClone( style || {} );
		next.t ??= {};
		next.t.root ??= {};
		next.t.root.normal ??= {};
		next.t.root.normal.desktop = { ...legacy, ...current };
		const cleanedStyle = { ...( attributes.style || {} ) };
		delete cleanedStyle.spacing;
		delete cleanedStyle.color;
		delete cleanedStyle.typography;
		delete cleanedStyle.elements;
		markNotPersistent?.();
		setAttributes( {
			wpbbStyle: next,
			style: Object.keys( cleanedStyle ).length
				? cleanedStyle
				: undefined,
			textColor: undefined,
			backgroundColor: undefined,
			gradient: undefined,
			fontSize: undefined,
			fontFamily: undefined,
		} );
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	const tgts = useMemo(
		() => buildTargets( foreign ? support : compileSupport( support ) ),
		[ support, foreign ]
	);
	const css = useMemo( () => {
		const clean = sanitize( style, tgts );
		if ( foreign && clean.adv ) {
			clean.adv = clean.adv.hide ? { hide: clean.adv.hide } : undefined;
		}
		// Responsive "hide" is not applied in the editor (the block is faded instead).
		if ( clean.adv ) {
			delete clean.adv.hide;
		}
		let out = toCss( rules( clean, tgts, scopeClass( clientId ) ) );
		// Preview the state being edited as if it were active.
		if ( isSelected && editing && editing.state !== 'normal' ) {
			const values = clean.t?.[ editing.target ]?.[ editing.state ];
			if ( values ) {
				const preview = {
					t: { [ editing.target ]: { normal: values } },
					adv: { transition: 0 },
				};
				out += toCss( rules( preview, tgts, scopeClass( clientId ) ) );
			}
		}
		return out;
	}, [ style, tgts, clientId, isSelected, editing, foreign ] );

	useCanvasStyle( `wpbb-e-style-${ clientId }`, css, [ device ] );

	const root = support.root || {};
	const extraGroups = [];
	if ( inContainer ) {
		extraGroups.push( 'child' );
	}
	const layout = root.layoutAttribute
		? {
				type: attributes[ root.layoutAttribute ],
				setType: ( v ) =>
					setAttributes( {
						[ root.layoutAttribute ]: v || undefined,
					} ),
		  }
		: undefined;
	const content = root.contentAttribute
		? {
				mode: attributes[ root.contentAttribute ],
				setMode: ( v ) =>
					setAttributes( { [ root.contentAttribute ]: v } ),
		  }
		: undefined;
	const showInspector = isSelected && ( ! foreign || inContainer );

	return (
		<>
			<BlockEdit { ...props } />
			{ showInspector && (
				<StyleInspector
					support={
						foreign
							? { root: { ...root, groups: [ 'visibility' ] } }
							: support
					}
					extraGroups={
						foreign ? [ 'child', 'dimensions' ] : extraGroups
					}
					layout={ layout }
					content={ content }
					foreign={ foreign }
					style={ style }
					onChange={ ( next ) =>
						setAttributes( {
							wpbbStyle:
								next && Object.keys( next ).length
									? next
									: undefined,
						} )
					}
					onEditingChange={ setEditing }
				/>
			) }
		</>
	);
}

addFilter( 'editor.BlockEdit', 'wpbb/style-system', withStyleSystem );

/** Scope class (+ overlay / editor-hidden markers) on the block wrapper. */
const withScopeClass = createHigherOrderComponent(
	( BlockListBlock ) => ( props ) => {
		const support =
			supportOf( props.name ) ||
			( props.attributes?.wpbbStyle ? FOREIGN_SUPPORT : null );
		if ( ! support ) {
			return <BlockListBlock { ...props } />;
		}
		return (
			<ScopedBlock
				BlockListBlock={ BlockListBlock }
				support={ support }
				{ ...props }
			/>
		);
	},
	'withWpbbScopeClass'
);

function ScopedBlock( { BlockListBlock, support, ...props } ) {
	const [ device ] = useDevice();
	const style = props.attributes.wpbbStyle;
	const classes = [ props.className, scopeClass( props.clientId ) ];
	if ( support.root?.overlay && style && hasOverlay( style ) ) {
		classes.push( 'wpbb-has-overlay' );
	}
	if ( style?.adv?.hide?.includes( device ) ) {
		classes.push( 'wpbb-is-editor-hidden' );
	}
	return (
		<BlockListBlock
			{ ...props }
			className={ classes.filter( Boolean ).join( ' ' ) }
		/>
	);
}

addFilter( 'editor.BlockListBlock', 'wpbb/style-scope', withScopeClass );
