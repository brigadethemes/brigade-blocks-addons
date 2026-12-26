/**
 * Video facade: swap the poster link for the player iframe on click.
 * Loaded only on pages that contain a Video block. No dependencies.
 */
document.addEventListener( 'click', ( event ) => {
	const facade = event.target.closest( '.wpbb-video__facade[data-embed]' );
	if ( ! facade ) {
		return;
	}
	event.preventDefault();

	const iframe = document.createElement( 'iframe' );
	iframe.src = facade.dataset.embed;
	iframe.title = facade.dataset.title || '';
	iframe.allow = facade.dataset.allow || '';
	iframe.allowFullscreen = true;

	facade.replaceWith( iframe );
	iframe.focus();
} );
