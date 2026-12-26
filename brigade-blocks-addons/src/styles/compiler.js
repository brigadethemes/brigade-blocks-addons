/**
 * Style system — compiler for the editor preview.
 * Mirrors includes/styles/class-compiler.php (tests/style-parity checks identical output).
 */
import SCHEMA from '../../includes/styles/schema.json';
import * as S from './sanitize';

// Breakpoints are managed centrally in PHP (wpbb_style_breakpoints filter) and passed to
// the editor as window.wpbbStyleConfig, so the preview always matches the frontend.
const central =
	typeof window !== 'undefined' && window.wpbbStyleConfig?.breakpoints;
if ( central ) {
	Object.assign( SCHEMA.breakpoints, central );
}

export { SCHEMA };
export const DEVICES = [ 'desktop', 'tablet', 'mobile' ];
const SIDES = [ 'top', 'right', 'bottom', 'left' ];
const CORNERS = [ 'topLeft', 'topRight', 'bottomRight', 'bottomLeft' ];

export function media( device ) {
	const bp = SCHEMA.breakpoints;
	if ( device === 'tablet' ) {
		return `@media (max-width: ${ bp.tablet }px)`;
	}
	if ( device === 'mobile' ) {
		return `@media (max-width: ${ bp.mobile }px)`;
	}
	return '';
}

export function targets( support = {} ) {
	const read = ( states ) => {
		const out = { normal: '' };
		if ( Array.isArray( states ) ) {
			states.forEach( ( s ) => {
				if ( SCHEMA.states[ s ] !== undefined ) {
					out[ s ] = SCHEMA.states[ s ];
				}
			} );
		} else if ( states && typeof states === 'object' ) {
			Object.entries( states ).forEach( ( [ k, v ] ) => {
				if (
					SCHEMA.states[ k ] !== undefined &&
					typeof v === 'string'
				) {
					out[ k ] = v;
				}
			} );
		}
		return out;
	};
	const root = support.root || {};
	const out = {
		root: {
			selector: '',
			states: read( root.states ),
			host: 'self',
			overlay: !! root.overlay,
		},
	};
	Object.entries( support.elements || {} ).forEach( ( [ key, el ] ) => {
		if ( ! /^[a-zA-Z][a-zA-Z0-9]*$/.test( key ) || ! el?.selector ) {
			return;
		}
		out[ key ] = {
			selector: el.selector,
			states: read( el.states ),
			host: el.stateHost === 'root' ? 'root' : 'self',
			overlay: false,
		};
	} );
	return out;
}

function sides( value, negative ) {
	const out = {};
	SIDES.forEach( ( side ) => {
		if ( value && value[ side ] !== undefined ) {
			const v = S.length( value[ side ], negative, negative );
			if ( v !== '' ) {
				out[ side ] = v;
			}
		}
	} );
	return out;
}

function radius( value ) {
	if ( ! value || typeof value !== 'object' ) {
		return S.length( value, false, false );
	}
	const out = {};
	CORNERS.forEach( ( c ) => {
		if ( value[ c ] !== undefined ) {
			const v = S.length( value[ c ], false, false );
			if ( v !== '' ) {
				out[ c ] = v;
			}
		}
	} );
	return out;
}

function borderSide( v ) {
	const o = {};
	if ( ! v || typeof v !== 'object' ) {
		return o;
	}
	if ( v.width !== undefined ) {
		const w = S.length( v.width, false, false );
		if ( w !== '' ) {
			o.width = w;
		}
	}
	if ( v.style !== undefined ) {
		const st = S.enumValue( v.style, [
			'solid',
			'dashed',
			'dotted',
			'double',
			'none',
		] );
		if ( st !== '' ) {
			o.style = st;
		}
	}
	if ( v.color !== undefined ) {
		const c = S.color( v.color );
		if ( c !== '' ) {
			o.color = c;
		}
	}
	return o;
}

function border( value ) {
	if ( ! value || typeof value !== 'object' ) {
		return {};
	}
	if ( SIDES.some( ( s ) => s in value ) ) {
		const out = {};
		SIDES.forEach( ( s ) => {
			if ( value[ s ] !== undefined ) {
				const v = borderSide( value[ s ] );
				if ( Object.keys( v ).length ) {
					out[ s ] = v;
				}
			}
		} );
		return out;
	}
	return borderSide( value );
}

function shadow( value ) {
	if ( value === 'none' ) {
		return 'none';
	}
	if ( ! Array.isArray( value ) ) {
		return [];
	}
	const len = ( v ) => {
		const l = S.length( v ?? 0, true, false );
		return l === '' ? '0' : l;
	};
	return value
		.slice( 0, 4 )
		.filter(
			( l ) => l && typeof l === 'object' && S.color( l.color ) !== ''
		)
		.map( ( l ) => ( {
			x: len( l.x ?? 0 ),
			y: len( l.y ?? 0 ),
			blur: len( Math.abs( parseFloat( l.blur ) || 0 ) ),
			spread: len( l.spread ?? 0 ),
			color: S.color( l.color ),
			inset: !! l.inset,
		} ) );
}

function background( value, normal ) {
	if ( ! value || typeof value !== 'object' || ! value.type ) {
		return {};
	}
	const type = S.enumValue(
		value.type,
		normal
			? [ 'color', 'gradient', 'image', 'none' ]
			: [ 'color', 'gradient', 'none' ]
	);
	if ( type === '' ) {
		return {};
	}
	if ( type === 'color' ) {
		const c = S.color( value.color ?? '' );
		return c === '' ? {} : { type, color: c };
	}
	if ( type === 'gradient' ) {
		const g = S.gradient( value.gradient ?? '' );
		return g === '' ? {} : { type, gradient: g };
	}
	if ( type === 'image' ) {
		const url = S.imageUrl( value.image );
		if ( url === '' ) {
			return {};
		}
		const x =
			value.position?.x !== undefined
				? S.number( value.position.x, 0, 1 )
				: '0.5';
		const y =
			value.position?.y !== undefined
				? S.number( value.position.y, 0, 1 )
				: '0.5';
		const pct = ( n ) =>
			`${ Math.round( parseFloat( n ) * 100 * 100 ) / 100 }%`;
		const size = value.size ?? 'cover';
		return {
			type,
			url,
			position: `${ pct( x ) } ${ pct( y ) }`,
			size: [ 'cover', 'contain', 'auto' ].includes( size )
				? size
				: S.length( size, false, false ) || 'cover',
			repeat: S.enumValue( value.repeat ?? 'no-repeat', [
				'no-repeat',
				'repeat',
				'repeat-x',
				'repeat-y',
			] ),
			attachment: S.enumValue( value.attachment ?? 'scroll', [
				'scroll',
				'fixed',
				'local',
			] ),
			color: value.color !== undefined ? S.color( value.color ) : '',
		};
	}
	return { type };
}

function overlay( value ) {
	if ( ! value || typeof value !== 'object' ) {
		return {};
	}
	const out = {};
	if ( value.gradient && S.gradient( value.gradient ) ) {
		out.gradient = S.gradient( value.gradient );
	} else if ( value.color && S.color( value.color ) ) {
		out.color = S.color( value.color );
	}
	if ( ! Object.keys( out ).length ) {
		return {};
	}
	out.opacity =
		value.opacity !== undefined && value.opacity !== ''
			? S.number( value.opacity, 0, 1 )
			: '0.5';
	return out;
}

function sanitizeProp( def, value, state ) {
	const negative = !! def.negative;
	switch ( def.type ) {
		case 'length':
			if ( def.keywords?.includes( value ) ) {
				return value;
			}
			return S.length( value, negative );
		case 'color':
			return S.color( value );
		case 'fontFamily':
			return S.fontFamily( value );
		case 'lineHeight':
			return S.lineHeight( value );
		case 'enum':
			return S.enumValue( value, def.values );
		case 'integer':
			return S.number( value, def.min, def.max, true );
		case 'number':
			return S.number( value, def.min, def.max );
		case 'alignSelf':
			return S.enumValue( value, [ 'left', 'center', 'right' ] );
		case 'box':
			return sides( value, negative );
		case 'radius':
			return radius( value );
		case 'border':
			return border( value );
		case 'shadow':
			return shadow( value );
		case 'background':
			return background( value, state === 'normal' );
		case 'overlay':
			return overlay( value );
		case 'transform':
			return transform( value );
	}
	return '';
}

/**
 * Mirrors Compiler::sanitize_transform(): identity parts are dropped.
 * @param {*} value
 */
function transform( value ) {
	if ( ! value || typeof value !== 'object' ) {
		return {};
	}
	const out = {};
	[ 'translateX', 'translateY' ].forEach( ( k ) => {
		if ( value[ k ] !== undefined ) {
			const v = S.length( value[ k ], true, false );
			if ( v !== '' && v !== '0' && parseFloat( v ) !== 0 ) {
				out[ k ] = v;
			}
		}
	} );
	[ 'scaleX', 'scaleY' ].forEach( ( k ) => {
		if ( value[ k ] !== undefined && value[ k ] !== '' ) {
			const v = S.number( value[ k ], 0, 5 );
			if ( v !== '' && v !== '1' ) {
				out[ k ] = v;
			}
		}
	} );
	const limits = {
		rotateX: 360,
		rotateY: 360,
		rotateZ: 360,
		skewX: 89,
		skewY: 89,
	};
	Object.entries( limits ).forEach( ( [ k, max ] ) => {
		if ( value[ k ] !== undefined && value[ k ] !== '' ) {
			const v = S.number( value[ k ], -max, max );
			if ( v !== '' && v !== '0' ) {
				out[ k ] = v;
			}
		}
	} );
	return out;
}

/**
 * Mirrors Compiler::transform_css().
 * @param {Object} t
 */
export function transformCss( t ) {
	const parts = [];
	if ( t.translateX !== undefined || t.translateY !== undefined ) {
		parts.push(
			`translate(${ t.translateX ?? '0' }, ${ t.translateY ?? '0' })`
		);
	}
	if ( t.scaleX !== undefined || t.scaleY !== undefined ) {
		parts.push( `scale(${ t.scaleX ?? '1' }, ${ t.scaleY ?? '1' })` );
	}
	[
		[ 'rotateX', 'rotateX' ],
		[ 'rotateY', 'rotateY' ],
		[ 'rotateZ', 'rotate' ],
	].forEach( ( [ k, fn ] ) => {
		if ( t[ k ] !== undefined ) {
			parts.push( `${ fn }(${ t[ k ] }deg)` );
		}
	} );
	if ( t.skewX !== undefined || t.skewY !== undefined ) {
		parts.push( `skew(${ t.skewX ?? '0' }deg, ${ t.skewY ?? '0' }deg)` );
	}
	return parts.join( ' ' );
}

const isEmpty = ( v ) =>
	v === '' ||
	v === null ||
	v === undefined ||
	( typeof v === 'object' &&
		! Array.isArray( v ) &&
		! Object.keys( v ).length ) ||
	( Array.isArray( v ) && ! v.length );

export function sanitize( style, tgts ) {
	const clean = {};
	if ( ! style || typeof style !== 'object' ) {
		return clean;
	}
	Object.entries( style.t || {} ).forEach( ( [ target, states ] ) => {
		if ( ! tgts[ target ] || ! states || typeof states !== 'object' ) {
			return;
		}
		Object.entries( states ).forEach( ( [ state, devices ] ) => {
			if ( tgts[ target ].states[ state ] === undefined || ! devices ) {
				return;
			}
			Object.entries( devices ).forEach( ( [ device, values ] ) => {
				if ( ! DEVICES.includes( device ) || ! values ) {
					return;
				}
				Object.entries( values ).forEach( ( [ prop, value ] ) => {
					const def = SCHEMA.props[ prop ];
					if (
						! def ||
						( device !== 'desktop' && ! def.responsive ) ||
						( state !== 'normal' && ! def.stateful )
					) {
						return;
					}
					const safe = sanitizeProp( def, value, state );
					if ( ! isEmpty( safe ) ) {
						clean.t ??= {};
						clean.t[ target ] ??= {};
						clean.t[ target ][ state ] ??= {};
						clean.t[ target ][ state ][ device ] ??= {};
						clean.t[ target ][ state ][ device ][ prop ] = safe;
					}
				} );
			} );
		} );
	} );

	const adv = style.adv;
	if ( adv && typeof adv === 'object' ) {
		const hide = DEVICES.filter(
			( d ) => Array.isArray( adv.hide ) && adv.hide.includes( d )
		);
		if ( hide.length ) {
			clean.adv = { ...clean.adv, hide };
		}
		if (
			adv.transition !== undefined &&
			adv.transition !== '' &&
			Number.isFinite( Number( adv.transition ) )
		) {
			clean.adv = {
				...clean.adv,
				transition: Math.max(
					0,
					Math.min( 2000, Math.trunc( Number( adv.transition ) ) )
				),
			};
		}
		if (
			[ 'ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out' ].includes(
				adv.easing
			)
		) {
			clean.adv = { ...clean.adv, easing: adv.easing };
		}
		if ( Array.isArray( adv.attrs ) ) {
			const attrs = adv.attrs
				.slice( 0, 10 )
				.map( ( a ) => ( {
					name: String( a?.name ?? '' )
						.trim()
						.toLowerCase(),
					value: String( a?.value ?? '' ).slice( 0, 200 ),
				} ) )
				.filter(
					( a ) =>
						/^data-[a-z0-9-]{1,40}$/.test( a.name ) ||
						[
							'title',
							'aria-label',
							'aria-describedby',
							'lang',
							'dir',
						].includes( a.name )
				);
			if ( attrs.length ) {
				clean.adv = { ...clean.adv, attrs };
			}
		}
	}
	return clean;
}

function borderDecl( decl, prefix, v ) {
	if ( v.width !== undefined ) {
		decl[ `${ prefix }width` ] = v.width;
		decl[ `${ prefix }style` ] = v.style ?? 'solid';
	} else if ( v.style !== undefined ) {
		decl[ `${ prefix }style` ] = v.style;
	}
	if ( v.color !== undefined ) {
		decl[ `${ prefix }color` ] = v.color;
	}
}

export function declarations( values ) {
	const decl = {};
	const extra = {};
	Object.entries( values ).forEach( ( [ prop, value ] ) => {
		const def = SCHEMA.props[ prop ];
		if ( def.css ) {
			decl[ def.css ] = value;
			return;
		}
		switch ( prop ) {
			case 'linkColor':
				extra.link = { color: value };
				break;
			case 'linkHoverColor':
				extra.linkHover = { color: value };
				break;
			case 'margin':
			case 'padding':
				Object.entries( value ).forEach(
					( [ side, v ] ) => ( decl[ `${ prop }-${ side }` ] = v )
				);
				break;
			case 'radius':
				if ( typeof value === 'string' ) {
					decl[ 'border-radius' ] = value;
				} else {
					const map = {
						topLeft: 'top-left',
						topRight: 'top-right',
						bottomRight: 'bottom-right',
						bottomLeft: 'bottom-left',
					};
					Object.entries( value ).forEach(
						( [ c, v ] ) =>
							( decl[ `border-${ map[ c ] }-radius` ] = v )
					);
				}
				break;
			case 'border':
				if ( SIDES.some( ( s ) => s in value ) ) {
					Object.entries( value ).forEach( ( [ side, v ] ) =>
						borderDecl( decl, `border-${ side }-`, v )
					);
				} else {
					borderDecl( decl, 'border-', value );
				}
				break;
			case 'shadow':
				if ( value === 'none' ) {
					decl[ 'box-shadow' ] = 'none';
				} else if ( value.length ) {
					decl[ 'box-shadow' ] = value
						.map(
							( l ) =>
								`${ l.inset ? 'inset ' : '' }${ l.x } ${
									l.y
								} ${ l.blur } ${ l.spread } ${ l.color }`
						)
						.join( ', ' );
				}
				break;
			case 'background':
				if ( value.type === 'none' ) {
					decl.background = 'none';
				} else if ( value.type === 'color' ) {
					decl[ 'background-color' ] = value.color;
					decl[ 'background-image' ] = 'none';
				} else if ( value.type === 'gradient' ) {
					decl[ 'background-image' ] = value.gradient;
				} else if ( value.type === 'image' ) {
					if ( value.color !== '' ) {
						decl[ 'background-color' ] = value.color;
					}
					decl[ 'background-image' ] = `url(${ value.url })`;
					decl[ 'background-position' ] = value.position;
					decl[ 'background-size' ] = value.size;
					decl[ 'background-repeat' ] = value.repeat;
					decl[ 'background-attachment' ] = value.attachment;
				}
				break;
			case 'overlay':
				extra.overlay = value.gradient
					? {
							'background-image': value.gradient,
							opacity: value.opacity,
					  }
					: {
							'background-color': value.color,
							opacity: value.opacity,
					  };
				break;
			case 'alignSelf':
				decl[ 'margin-left' ] = value === 'left' ? '0' : 'auto';
				decl[ 'margin-right' ] = value === 'right' ? '0' : 'auto';
				break;
			case 'gridColumns':
				decl[ 'grid-template-columns' ] = `repeat(${ parseInt(
					value,
					10
				) }, minmax(0, 1fr))`;
				break;
			case 'transform':
				if ( Object.keys( value ).length ) {
					decl.transform = transformCss( value );
				}
				break;
		}
	} );
	return { decl, extra };
}

export function selector( scope, target, pseudo, append = '' ) {
	// "&" in a custom state is a template for the element (or the scope, for the root).
	if ( pseudo.includes( '&' ) ) {
		if ( target.selector === '' ) {
			return pseudo.replaceAll( '&', scope ) + append;
		}
		return target.selector
			.split( ',' )
			.map(
				( el ) =>
					`${ scope } ${ pseudo.replaceAll(
						'&',
						el.trim()
					) }${ append }`
			)
			.join( ', ' );
	}
	if ( target.selector === '' ) {
		const rootPseudo =
			pseudo === ':focus-visible' ? ':focus-within' : pseudo;
		return scope + rootPseudo + append;
	}
	return target.selector
		.split( ',' )
		.map( ( el ) => el.trim() )
		.map( ( el ) => {
			if ( target.host === 'root' ) {
				const hostPseudo =
					pseudo === ':focus-visible' ? ':focus-within' : pseudo;
				return `${ scope }${ hostPseudo } ${ el }${ append }`;
			}
			return `${ scope } ${ el }${ pseudo }${ append }`;
		} )
		.join( ', ' );
}

export function rules( style, tgts, cls ) {
	const scope = `.${ cls }`.repeat( 3 );
	const out = [];
	const duration =
		style.adv?.transition !== undefined ? style.adv.transition : 200;
	const easing = style.adv?.easing ?? 'ease';
	// Only the properties states can change — never "all", which is expensive.
	const transition =
		duration > 0
			? [
					'color',
					'background-color',
					'border-color',
					'box-shadow',
					'opacity',
					'transform',
			  ]
					.map( ( p ) => `${ p } ${ duration }ms ${ easing }` )
					.join( ', ' )
			: '';
	const rule = ( sel, decl, group ) =>
		group
			? { selector: sel, declarations: decl, rules_group: group }
			: { selector: sel, declarations: decl };

	Object.entries( style.t || {} ).forEach( ( [ key, states ] ) => {
		const target = tgts[ key ];
		const hasStateCss = Object.keys( states ).some(
			( s ) => s !== 'normal'
		);
		Object.entries( states ).forEach( ( [ state, devices ] ) => {
			const pseudo = target.states[ state ];
			Object.entries( devices ).forEach( ( [ device, values ] ) => {
				const { decl, extra } = declarations( values );
				const group = media( device );
				if (
					state === 'normal' &&
					device === 'desktop' &&
					hasStateCss &&
					transition &&
					decl.transition === undefined
				) {
					decl.transition = transition;
				}
				if ( Object.keys( decl ).length ) {
					out.push(
						rule( selector( scope, target, pseudo ), decl, group )
					);
				}
				if ( extra.link ) {
					out.push(
						rule(
							selector( scope, target, pseudo, ' a' ),
							extra.link,
							group
						)
					);
				}
				if ( extra.linkHover ) {
					out.push(
						rule(
							`${ selector(
								scope,
								target,
								pseudo,
								' a:hover'
							) }, ${ selector(
								scope,
								target,
								pseudo,
								' a:focus-visible'
							) }`,
							extra.linkHover,
							group
						)
					);
				}
				if ( extra.overlay && target.overlay ) {
					out.push(
						rule(
							selector( scope, target, pseudo, '::before' ),
							extra.overlay,
							group
						)
					);
				}
			} );
		} );
	} );

	if ( style.adv?.hide?.length ) {
		const bp = SCHEMA.breakpoints;
		const q = {
			desktop: `@media (min-width: ${ bp.tablet + 1 }px)`,
			tablet: `@media (min-width: ${ bp.mobile + 1 }px) and (max-width: ${
				bp.tablet
			}px)`,
			mobile: `@media (max-width: ${ bp.mobile }px)`,
		};
		style.adv.hide.forEach( ( d ) =>
			out.push( rule( scope, { display: 'none !important' }, q[ d ] ) )
		);
	}
	return out;
}

/**
 * Rules → CSS text (editor only; the frontend uses core's style engine).
 * Values were validated above; '<' can never appear, so the text is safe inside <style>.
 * @param {Array} list
 */
export function toCss( list ) {
	return list
		.map( ( r ) => {
			const body = Object.entries( r.declarations )
				.map( ( [ p, v ] ) => `${ p }:${ v };` )
				.join( '' );
			const css = `${ r.selector }{${ body }}`;
			return r.rules_group ? `${ r.rules_group }{${ css }}` : css;
		} )
		.join( '' );
}

export function hasOverlay( style ) {
	return Object.values( style.t?.root || {} ).some( ( devices ) =>
		Object.values( devices ).some( ( v ) => v.overlay )
	);
}
