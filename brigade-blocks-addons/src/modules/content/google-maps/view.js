/**
 * Google Maps click-to-load: replace the consent placeholder with the map iframe.
 * Loaded only on pages that contain a Google Maps block. No dependencies.
 */
document.addEventListener( 'click', ( event ) => {
	const button = event.target.closest( '.wpbb-map__load[data-embed]' );
	if ( ! button ) {
		return;
	}
	event.preventDefault();

	const iframe = document.createElement( 'iframe' );
	iframe.src = button.dataset.embed;
	iframe.title = button.dataset.title || '';
	iframe.allowFullscreen = true;
	iframe.referrerPolicy = 'no-referrer-when-downgrade';

	button.closest( '.wpbb-map__consent' ).replaceWith( iframe );
	iframe.focus();
} );
