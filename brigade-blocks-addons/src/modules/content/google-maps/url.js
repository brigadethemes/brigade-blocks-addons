/**
 * Google Maps URLs. Mirrors wpbb_google_maps_urls() in includes/helpers.php.
 *
 * The keyless embed endpoint (maps.google.com/maps?output=embed) needs no API key.
 */

/**
 * @param {string} address Address or place name.
 * @param {number} zoom    Zoom level 1–21.
 * @param {string} mapType roadmap | satellite.
 * @return {string} Embed URL.
 */
export function embedUrl( address, zoom, mapType ) {
	const params = new URLSearchParams( {
		q: address,
		z: String( zoom ),
		t: mapType === 'satellite' ? 'k' : 'm',
		output: 'embed',
	} );
	return `https://maps.google.com/maps?${ params.toString() }`;
}

/**
 * @param {string} address Destination.
 * @return {string} Directions URL.
 */
export function directionsUrl( address ) {
	return `https://www.google.com/maps/dir/?api=1&destination=${ encodeURIComponent(
		address
	) }`;
}
