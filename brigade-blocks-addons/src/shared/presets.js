/**
 * Setting presets: a choice (e.g. Layout → Slider) that brings sensible starting values
 * for related settings, without ever overwriting what the user changed. Used by blocks
 * that offer one block with several layouts instead of near-duplicate block variations.
 */

/**
 * Build a preset applier for a block.
 *
 * @param {Object} presets  { kind: { value: { attribute: presetValue } } }.
 * @param {Object} metadata The block's block.json (for attribute defaults).
 * @return {Function} ( attrs, kind, value ) => attributes to set. Values the previous
 *                    preset set and the user left alone go back to their defaults; the
 *                    new preset then fills in whatever is still at its default.
 */
export function createPresets( presets, metadata ) {
	const defaultOf = ( key ) => metadata.attributes[ key ]?.default;
	return ( attrs, kind, value ) => {
		const next = { [ kind ]: value };
		const current = { ...attrs };
		Object.entries( presets[ kind ]?.[ attrs[ kind ] ] || {} ).forEach(
			( [ key, v ] ) => {
				if ( current[ key ] === v ) {
					current[ key ] = next[ key ] = defaultOf( key );
				}
			}
		);
		Object.entries( presets[ kind ]?.[ value ] || {} ).forEach(
			( [ key, v ] ) => {
				if ( current[ key ] === defaultOf( key ) ) {
					next[ key ] = v;
				}
			}
		);
		return next;
	};
}
