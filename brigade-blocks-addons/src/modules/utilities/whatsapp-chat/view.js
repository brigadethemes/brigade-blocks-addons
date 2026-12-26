/**
 * WhatsApp Chat — the greeting card is a <details> element and works without this
 * script. This adds: Escape closes it (focus returns to the button), and a click
 * outside closes it.
 */
( function () {
	function init( details ) {
		if ( details.wpbbWa ) {
			return;
		}
		details.wpbbWa = true;
		const summary = details.querySelector( 'summary' );

		details.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'Escape' && details.open ) {
				details.open = false;
				summary.focus();
			}
		} );
		document.addEventListener( 'click', function ( e ) {
			if ( details.open && ! details.contains( e.target ) ) {
				details.open = false;
			}
		} );
	}

	function boot() {
		document.querySelectorAll( '[data-wpbb-wa]' ).forEach( init );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
