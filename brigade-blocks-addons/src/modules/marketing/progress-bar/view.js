/**
 * Progress Bar: fill the bar when it scrolls into view. No dependencies.
 * Without this script (or with reduced motion) bars are simply shown filled.
 */
function boot() {
	if (
		window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ||
		! ( 'IntersectionObserver' in window )
	) {
		return;
	}
	const bars = document.querySelectorAll( '.wpbb-progress.is-animated' );
	const observer = new IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					observer.unobserve( entry.target );
					// Next frame, so the empty state paints before the transition starts.
					requestAnimationFrame( () =>
						entry.target.classList.remove( 'is-pending' )
					);
				}
			} );
		},
		{ threshold: 0.3 }
	);
	bars.forEach( ( bar ) => {
		bar.classList.add( 'is-pending' );
		observer.observe( bar );
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', boot );
} else {
	boot();
}
