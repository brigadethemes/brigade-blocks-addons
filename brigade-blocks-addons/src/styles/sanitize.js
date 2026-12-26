/**
 * Style system — value validators for the editor preview.
 * Mirrors includes/styles/class-sanitizer.php; keep the two in sync (tests/style-parity).
 */

const UNITS = 'px|em|rem|%|vh|vw|svh|dvh|vmin|vmax|ch';

export function presetVar( value ) {
	const m = /^var:preset\|([a-z0-9-]+)\|([a-z0-9-]+)$/.exec( value );
	return m ? `var(--wp--preset--${ m[ 1 ] }--${ m[ 2 ] })` : value;
}

export function isVar( value, type = '' ) {
	const t = type
		? type.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' )
		: '[a-z0-9-]+';
	return (
		new RegExp( `^var\\(--wp--preset--${ t }--[a-z0-9-]+\\)$` ).test(
			value
		) || /^var\(--wpbb-[a-z0-9-]+\)$/.test( value )
	);
}

export function length( value, negative = false, auto = true ) {
	if ( typeof value === 'number' && Number.isFinite( value ) ) {
		value = `${ value }px`;
	}
	if ( typeof value !== 'string' ) {
		return '';
	}
	value = presetVar( value.trim() );
	if ( value === '' || value.length > 60 ) {
		return '';
	}
	if ( auto && value === 'auto' ) {
		return 'auto';
	}
	if ( isVar( value ) ) {
		return value;
	}
	const sign = negative ? '-?' : '';
	if (
		new RegExp( `^${ sign }(\\d+(\\.\\d+)?|\\.\\d+)(${ UNITS })$` ).test(
			value
		)
	) {
		return value;
	}
	if ( new RegExp( `^${ sign }(\\d+(\\.\\d+)?|\\.\\d+)$` ).test( value ) ) {
		return parseFloat( value ) === 0 ? '0' : `${ value }px`;
	}
	return '';
}

export function color( value ) {
	if ( typeof value !== 'string' ) {
		return '';
	}
	value = presetVar( value.trim() );
	if ( value === '' || value.length > 80 ) {
		return '';
	}
	if ( /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test( value ) ) {
		return value;
	}
	if ( /^(rgb|rgba|hsl|hsla)\(\s*[0-9.%\s,/-]+\)$/i.test( value ) ) {
		// Core's CSS filter rejects functional colours outside gradients, so store them as hex.
		return functionalToHex( value );
	}
	if (
		[ 'transparent', 'currentcolor', 'inherit' ].includes(
			value.toLowerCase()
		)
	) {
		return value.toLowerCase();
	}
	return isVar( value ) ? value : '';
}

/**
 * rgb()/rgba()/hsl()/hsla() → #rrggbb[aa]. Mirrors Sanitizer::functional_to_hex().
 * @param {*} value
 */
export function functionalToHex( value ) {
	const m = /^(rgba?|hsla?)\((.*)\)$/i.exec( String( value ).trim() );
	if ( ! m ) {
		return '';
	}
	const parts = m[ 2 ].trim().split( /[\s,/]+/ );
	if ( parts.length < 3 || parts.length > 4 ) {
		return '';
	}
	const num = ( v, scale ) =>
		v.endsWith( '%' )
			? ( parseFloat( v ) / 100 ) * scale
			: parseFloat( v ) || 0;
	const alpha =
		parts[ 3 ] !== undefined
			? Math.max( 0, Math.min( 1, num( parts[ 3 ], 1 ) ) )
			: 1;

	let rgb;
	if ( m[ 1 ].toLowerCase().startsWith( 'rgb' ) ) {
		rgb = [
			num( parts[ 0 ], 255 ),
			num( parts[ 1 ], 255 ),
			num( parts[ 2 ], 255 ),
		];
	} else {
		const h =
			( ( ( ( parseFloat( parts[ 0 ] ) || 0 ) % 360 ) + 360 ) % 360 ) /
			360;
		const s = Math.max(
			0,
			Math.min( 1, ( parseFloat( parts[ 1 ] ) || 0 ) / 100 )
		);
		const l = Math.max(
			0,
			Math.min( 1, ( parseFloat( parts[ 2 ] ) || 0 ) / 100 )
		);
		const q = l < 0.5 ? l * ( 1 + s ) : l + s - l * s;
		const p = 2 * l - q;
		const hue = ( t ) => {
			if ( t < 0 ) {
				t += 1;
			} else if ( t > 1 ) {
				t -= 1;
			}
			if ( t < 1 / 6 ) {
				return p + ( q - p ) * 6 * t;
			}
			if ( t < 1 / 2 ) {
				return q;
			}
			if ( t < 2 / 3 ) {
				return p + ( q - p ) * ( 2 / 3 - t ) * 6;
			}
			return p;
		};
		rgb =
			s <= 0
				? [ l * 255, l * 255, l * 255 ]
				: [
						hue( h + 1 / 3 ) * 255,
						hue( h ) * 255,
						hue( h - 1 / 3 ) * 255,
				  ];
	}

	const hex2 = ( c ) =>
		Math.round( Math.max( 0, Math.min( 255, c ) ) )
			.toString( 16 )
			.padStart( 2, '0' );
	return (
		'#' +
		rgb.map( hex2 ).join( '' ) +
		( alpha < 1 ? hex2( alpha * 255 ) : '' )
	);
}

export function gradient( value ) {
	if ( typeof value !== 'string' ) {
		return '';
	}
	value = presetVar( value.trim() );
	if ( isVar( value, 'gradient' ) ) {
		return value;
	}
	if (
		value.length > 600 ||
		! /^(repeating-)?(linear|radial|conic)-gradient\([a-z0-9#%.,()\s-]+\)$/i.test(
			value
		)
	) {
		return '';
	}
	let depth = 0;
	for ( const char of value ) {
		depth += ( char === '(' ) - ( char === ')' );
		if ( depth < 0 ) {
			return '';
		}
	}
	return depth === 0 ? value : '';
}

export function fontFamily( value ) {
	if ( typeof value !== 'string' ) {
		return '';
	}
	value = presetVar( value.trim() );
	if ( isVar( value, 'font-family' ) || isVar( value ) ) {
		return value;
	}
	return /^[A-Za-z0-9 ,"'-]{1,200}$/.test( value ) ? value : '';
}

export function lineHeight( value ) {
	const n = typeof value === 'number' ? value : Number( value );
	if (
		value !== '' &&
		value !== null &&
		Number.isFinite( n ) &&
		n >= 0.5 &&
		n <= 5 &&
		/^-?[\d.]+$/.test( String( value ) )
	) {
		return String( Number( n ) );
	}
	return length( value, false, false );
}

export function enumValue( value, allowed ) {
	return allowed.includes( String( value ) ) ? String( value ) : '';
}

export function number( value, min, max, int = false ) {
	if (
		value === '' ||
		value === null ||
		value === undefined ||
		! Number.isFinite( Number( value ) )
	) {
		return '';
	}
	let num = int ? Math.trunc( Number( value ) ) : Number( value );
	num = Math.max( min, Math.min( max, num ) );
	return String( int ? num : Math.round( num * 1000 ) / 1000 );
}

export function imageUrl( image ) {
	if (
		! image ||
		typeof image !== 'object' ||
		typeof image.url !== 'string'
	) {
		return '';
	}
	// The editor only needs to reject anything that could escape url(); PHP re-resolves IDs.
	return /^https?:\/\/[^"'()\\\s]+$/i.test( image.url ) ? image.url : '';
}
