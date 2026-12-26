/**
 * Number formatting shared by the editor and view script. Mirrors wpbb_format_number().
 *
 * @param {number} value     Value.
 * @param {number} decimals  Decimal places.
 * @param {string} separator Thousands separator ("," "." " " or "").
 * @return {string} Formatted number.
 */
export default function formatNumber( value, decimals, separator ) {
	const fixed = Math.abs( value ).toFixed( Math.max( 0, decimals ) );
	const [ int, frac ] = fixed.split( '.' );
	const grouped = int.replace( /\B(?=(\d{3})+(?!\d))/g, separator );
	// A "." thousands separator uses "," for decimals, and vice versa.
	const point = separator === '.' ? ',' : '.';
	return ( value < 0 ? '-' : '' ) + grouped + ( frac ? point + frac : '' );
}
