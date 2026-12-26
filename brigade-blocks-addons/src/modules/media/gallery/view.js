/**
 * Gallery — tag filter. Buttons show only the images tagged with the chosen tag;
 * hidden images are also skipped by the lightbox. Announces the result to screen
 * readers. Without JavaScript every image stays visible.
 */
( function () {
	'use strict';

	function init( root ) {
		const buttons = root.querySelectorAll( '.wpbb-gallery__filter-btn' );
		const items = root.querySelectorAll( '.wpbb-gallery__item' );
		const status = root.querySelector( '[role="status"]' );
		const label = root.getAttribute( 'data-showing' ) || '%d';

		buttons.forEach( function ( button ) {
			button.addEventListener( 'click', function () {
				const tag = button.getAttribute( 'data-filter' );
				let shown = 0;
				buttons.forEach( function ( b ) {
					const on = b === button;
					b.classList.toggle( 'is-active', on );
					b.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				} );
				items.forEach( function ( item ) {
					const tags = (
						item.getAttribute( 'data-tags' ) || ''
					).split( ' ' );
					const visible = ! tag || tags.indexOf( tag ) !== -1;
					item.hidden = ! visible;
					shown += visible ? 1 : 0;
				} );
				if ( status ) {
					status.textContent = label.replace( '%d', shown );
				}
			} );
		} );
	}

	function boot() {
		document
			.querySelectorAll( '[data-wpbb-gallery-filter]' )
			.forEach( init );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
