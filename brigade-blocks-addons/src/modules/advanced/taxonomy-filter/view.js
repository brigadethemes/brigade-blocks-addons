/**
 * Taxonomy Filter (dropdown): go to the chosen term's archive right away and hide
 * the "Go" button, which is only needed without JavaScript.
 */
document.querySelectorAll( '.wpbb-terms__form' ).forEach( ( form ) => {
	form.classList.add( 'is-enhanced' );
} );

document.addEventListener( 'change', ( event ) => {
	const select = event.target.closest( '.wpbb-terms__select' );
	if ( ! select ) {
		return;
	}
	const option = select.options[ select.selectedIndex ];
	const url = option?.dataset.url || select.form.dataset.allUrl;
	if ( url ) {
		window.location.assign( url );
	}
} );
