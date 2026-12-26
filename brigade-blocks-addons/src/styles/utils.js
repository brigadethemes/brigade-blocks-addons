/**
 * Style system — editor helpers: groups, value paths, devices, palettes.
 */
import { __ } from '@wordpress/i18n';
import { useSelect, useDispatch } from '@wordpress/data';
import { useSettings } from '@wordpress/block-editor';
import { SCHEMA } from './compiler';

/**
 * Resolve a target's group list, expanding "@preset" shorthands from the schema.
 * @param {string[]} groups
 */
export function resolveGroups( groups = [] ) {
	const out = new Set();
	groups.forEach( ( g ) => {
		if ( typeof g === 'string' && g.startsWith( '@' ) ) {
			( SCHEMA.presets[ g.slice( 1 ) ] || [] ).forEach( ( x ) =>
				out.add( x )
			);
		} else {
			out.add( g );
		}
	} );
	return out;
}

/**
 * Groups every block may use at the root when it sits in a container (flex-item and
 * sizing settings). Mirrors Support::CONTEXT_GROUPS in PHP; they are always allowed when
 * compiling so a block keeps its settings wherever it is rendered.
 */
export const CONTEXT_GROUPS = [ 'child', 'dimensions' ];

/**
 * Support config used for compiling: the block's own plus the context groups.
 * @param {Object} support
 */
export function compileSupport( support = {} ) {
	const root = support.root || {};
	return {
		...support,
		root: {
			...root,
			groups: [ ...( root.groups || [] ), ...CONTEXT_GROUPS ],
		},
	};
}

/**
 * Targets for the inspector: [{ key, label, groups:Set, states:[names] }].
 * @param {Object}   support
 * @param {string[]} extraGroups
 */
export function inspectorTargets( support = {}, extraGroups = [] ) {
	const list = [];
	const root = support.root || {};
	const rootGroups = resolveGroups( [
		...( root.groups || [] ),
		...extraGroups,
	] );
	// Overlays are only output for roots that declare them (the Container), so
	// don't offer the control anywhere else.
	if ( ! root.overlay ) {
		rootGroups.delete( 'overlay' );
	}
	if ( rootGroups.size ) {
		list.push( {
			key: 'root',
			label: root.label || __( 'Block', 'brigade-blocks-addons' ),
			groups: rootGroups,
			states: [ 'normal', ...stateNames( root.states ) ],
		} );
	}
	Object.entries( support.elements || {} ).forEach( ( [ key, el ] ) => {
		list[ el.default ? 'unshift' : 'push' ]( {
			key,
			label: el.label || key,
			groups: resolveGroups( el.groups ),
			states: [ 'normal', ...stateNames( el.states ) ],
		} );
	} );
	return list;
}

function stateNames( states ) {
	if ( Array.isArray( states ) ) {
		return states;
	}
	return states && typeof states === 'object' ? Object.keys( states ) : [];
}

export const STATE_LABELS = {
	normal: __( 'Normal', 'brigade-blocks-addons' ),
	hover: __( 'Hover', 'brigade-blocks-addons' ),
	focus: __( 'Focus', 'brigade-blocks-addons' ),
	active: __( 'Active', 'brigade-blocks-addons' ),
};

export const DEVICE_LABELS = {
	desktop: __( 'Desktop', 'brigade-blocks-addons' ),
	tablet: __( 'Tablet', 'brigade-blocks-addons' ),
	mobile: __( 'Mobile', 'brigade-blocks-addons' ),
};

/**
 * Props of a group that may be edited in a given state.
 * @param {string} group
 * @param {string} state
 */
export function groupProps( group, state ) {
	return Object.entries( SCHEMA.props )
		.filter(
			( [ , def ] ) =>
				def.group === group && ( state === 'normal' || def.stateful )
		)
		.map( ( [ key ] ) => key );
}

/**
 * Whether a group has anything editable in this state.
 * @param {Set<string>} groups
 * @param {string}      group
 * @param {string}      state
 */
export function groupAvailable( groups, group, state ) {
	if ( ! groups.has( group ) ) {
		return false;
	}
	if ( group === 'attributes' ) {
		return false; // Rendered in the core Advanced panel instead.
	}
	if ( [ 'visibility', 'transition' ].includes( group ) ) {
		return state === 'normal';
	}
	return groupProps( group, state ).length > 0;
}

export function isResponsive( prop ) {
	return !! SCHEMA.props[ prop ]?.responsive;
}

/**
 * Immutable set of style.t[target][state][device][prop]; empty values are pruned.
 * @param {Object} style
 * @param {string} target
 * @param {string} state
 * @param {string} device
 * @param {string} prop
 * @param {*}      value
 */
export function setStyleValue(
	style = {},
	target,
	state,
	device,
	prop,
	value
) {
	const next = structuredClone( style || {} );
	const dev = isResponsive( prop ) ? device : 'desktop';
	next.t ??= {};
	next.t[ target ] ??= {};
	next.t[ target ][ state ] ??= {};
	next.t[ target ][ state ][ dev ] ??= {};
	const bag = next.t[ target ][ state ][ dev ];
	const empty =
		value === undefined ||
		value === null ||
		value === '' ||
		( Array.isArray( value ) && ! value.length ) ||
		( typeof value === 'object' &&
			! Array.isArray( value ) &&
			! Object.values( value ).some(
				( v ) => v !== undefined && v !== '' && v !== null
			) );
	if ( empty ) {
		delete bag[ prop ];
	} else {
		bag[ prop ] = value;
	}
	// Prune empty branches so saved markup stays small.
	if ( ! Object.keys( bag ).length ) {
		delete next.t[ target ][ state ][ dev ];
	}
	if ( ! Object.keys( next.t[ target ][ state ] ).length ) {
		delete next.t[ target ][ state ];
	}
	if ( ! Object.keys( next.t[ target ] ).length ) {
		delete next.t[ target ];
	}
	if ( ! Object.keys( next.t ).length ) {
		delete next.t;
	}
	return next;
}

export function getStyleValue( style, target, state, device, prop ) {
	const dev = isResponsive( prop ) ? device : 'desktop';
	return style?.t?.[ target ]?.[ state ]?.[ dev ]?.[ prop ];
}

/**
 * Value inherited from a larger screen (shown as a hint on tablet/mobile).
 * @param {Object} style
 * @param {string} target
 * @param {string} state
 * @param {string} device
 * @param {string} prop
 */
export function inheritedValue( style, target, state, device, prop ) {
	if ( ! isResponsive( prop ) || device === 'desktop' ) {
		return undefined;
	}
	const order = device === 'mobile' ? [ 'tablet', 'desktop' ] : [ 'desktop' ];
	for ( const d of order ) {
		const v = style?.t?.[ target ]?.[ state ]?.[ d ]?.[ prop ];
		if ( v !== undefined ) {
			return v;
		}
	}
	return undefined;
}

/**
 * Which devices have values for any of the given props (for the ● indicators).
 * @param {Object}   style
 * @param {string}   target
 * @param {string}   state
 * @param {string[]} props
 */
export function devicesWithValues( style, target, state, props ) {
	const out = new Set();
	[ 'desktop', 'tablet', 'mobile' ].forEach( ( d ) => {
		if (
			props.some(
				( p ) =>
					style?.t?.[ target ]?.[ state ]?.[ d ]?.[ p ] !== undefined
			)
		) {
			out.add( d );
		}
	} );
	return out;
}

/** Current editor preview device, lower-cased, and a setter that switches the preview. */
export function useDevice() {
	const device = useSelect( ( select ) => {
		const editor = select( 'core/editor' );
		const legacy = select( 'core/edit-post' );
		return (
			editor?.getDeviceType?.() ||
			legacy?.__experimentalGetPreviewDeviceType?.() ||
			'Desktop'
		).toLowerCase();
	}, [] );
	const editorDispatch = useDispatch( 'core/editor' );
	const setDevice = ( d ) => {
		const name = d.charAt( 0 ).toUpperCase() + d.slice( 1 );
		editorDispatch?.setDeviceType?.( name );
	};
	return [
		[ 'desktop', 'tablet', 'mobile' ].includes( device )
			? device
			: 'desktop',
		setDevice,
	];
}

/** Dinox tokens offered alongside the theme palette. Stored as CSS variables. */
export const DONIX_COLORS = [
	{
		name: __( 'Brand', 'brigade-blocks-addons' ),
		slug: 'brand',
		color: '#f26440',
	},
	{
		name: __( 'Brand (text)', 'brigade-blocks-addons' ),
		slug: 'brand-text',
		color: '#c4451f',
	},
	{
		name: __( 'Brand tint', 'brigade-blocks-addons' ),
		slug: 'brand-tint',
		color: '#fdf3f3',
	},
	{
		name: __( 'Ink', 'brigade-blocks-addons' ),
		slug: 'ink',
		color: '#232439',
	},
	{
		name: __( 'Ink alt', 'brigade-blocks-addons' ),
		slug: 'ink-alt',
		color: '#2c2d45',
	},
	{
		name: __( 'Body text', 'brigade-blocks-addons' ),
		slug: 'body-text',
		color: '#6d7174',
	},
	{
		name: __( 'Surface', 'brigade-blocks-addons' ),
		slug: 'surface',
		color: '#ffffff',
	},
	{
		name: __( 'Surface tint', 'brigade-blocks-addons' ),
		slug: 'surface-tint',
		color: '#f2f6f6',
	},
	{
		name: __( 'Mint', 'brigade-blocks-addons' ),
		slug: 'accent-mint',
		color: '#c5ebe9',
	},
	{
		name: __( 'Border', 'brigade-blocks-addons' ),
		slug: 'border',
		color: '#ebeced',
	},
];

/** Theme + default + custom palettes, plus Dinox tokens, as ColorPalette origins. */
export function usePalettes() {
	const [
		theme,
		defaults,
		custom,
		gradientsTheme,
		gradientsDefault,
		gradientsCustom,
	] = useSettings(
		'color.palette.theme',
		'color.palette.default',
		'color.palette.custom',
		'color.gradients.theme',
		'color.gradients.default',
		'color.gradients.custom'
	);
	const colors = [
		{
			name: __( 'Brigade Blocks', 'brigade-blocks-addons' ),
			colors: DONIX_COLORS.map( ( c ) => ( {
				...c,
				value: `var(--wpbb-${ c.slug })`,
			} ) ),
		},
		theme?.length && {
			name: __( 'Theme', 'brigade-blocks-addons' ),
			colors: theme,
		},
		defaults?.length && {
			name: __( 'Default', 'brigade-blocks-addons' ),
			colors: defaults,
		},
		custom?.length && {
			name: __( 'Custom', 'brigade-blocks-addons' ),
			colors: custom,
		},
	].filter( Boolean );
	const gradients = [
		gradientsTheme?.length && {
			name: __( 'Theme', 'brigade-blocks-addons' ),
			gradients: gradientsTheme,
		},
		gradientsDefault?.length && {
			name: __( 'Default', 'brigade-blocks-addons' ),
			gradients: gradientsDefault,
		},
		gradientsCustom?.length && {
			name: __( 'Custom', 'brigade-blocks-addons' ),
			gradients: gradientsCustom,
		},
	].filter( Boolean );
	return { colors, gradients };
}

/**
 * Map a picked hex back to a preset/token variable when it matches one exactly.
 * @param {string} hex
 * @param {Array}  palettes
 */
export function toStoredColor( hex, palettes ) {
	if ( ! hex ) {
		return '';
	}
	for ( const origin of palettes ) {
		for ( const c of origin.colors ) {
			if ( c.color?.toLowerCase() === hex.toLowerCase() ) {
				return c.value || `var(--wp--preset--color--${ c.slug })`;
			}
		}
	}
	return hex;
}

/**
 * Resolve a stored variable back to a hex for swatches and pickers.
 * @param {*}     value
 * @param {Array} palettes
 */
export function toDisplayColor( value, palettes ) {
	if ( ! value || ! value.startsWith( 'var(' ) ) {
		return value || '';
	}
	for ( const origin of palettes ) {
		for ( const c of origin.colors ) {
			const v = c.value || `var(--wp--preset--color--${ c.slug })`;
			if ( v === value ) {
				return c.color;
			}
		}
	}
	return '';
}
