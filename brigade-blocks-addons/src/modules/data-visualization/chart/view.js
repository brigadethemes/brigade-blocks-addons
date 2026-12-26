/**
 * Chart: hover tooltips and the entrance animation. The chart itself is complete
 * without this script (server-rendered SVG + a data table for screen readers).
 */
const reduceMotion = window.matchMedia(
	'(prefers-reduced-motion: reduce)'
).matches;

const observer =
	'IntersectionObserver' in window
		? new window.IntersectionObserver(
				( entries ) => {
					entries.forEach( ( entry ) => {
						if ( entry.isIntersecting ) {
							entry.target.classList.add( 'is-visible' );
							observer.unobserve( entry.target );
						}
					} );
				},
				{ threshold: 0.25 }
		  )
		: null;

document.querySelectorAll( '.wpbb-chart' ).forEach( ( chart ) => {
	// Animate only when the chart is still below the fold, so nothing a visitor
	// already sees disappears and reappears.
	const below = chart.getBoundingClientRect().top > window.innerHeight * 0.75;
	if (
		chart.classList.contains( 'is-animated' ) &&
		! reduceMotion &&
		observer &&
		below
	) {
		chart.classList.add( 'is-armed' );
		observer.observe( chart );
	}

	// The styled tooltip replaces the native <title> tooltips (kept for no-JS).
	chart
		.querySelectorAll( 'svg title' )
		.forEach( ( title ) => title.remove() );

	const tip = document.createElement( 'div' );
	tip.className = 'wpbb-chart__tip';
	tip.hidden = true;
	tip.setAttribute( 'aria-hidden', 'true' );
	chart.append( tip );

	const place = ( event ) => {
		const box = chart.getBoundingClientRect();
		tip.style.left = `${ event.clientX - box.left }px`;
		tip.style.top = `${ event.clientY - box.top }px`;
	};

	chart.addEventListener( 'pointerover', ( event ) => {
		const target = event.target.closest( '[data-tip]' );
		if ( ! target ) {
			return;
		}
		tip.textContent = target.getAttribute( 'data-tip' );
		tip.hidden = false;
		place( event );
	} );
	chart.addEventListener( 'pointermove', ( event ) => {
		if ( ! tip.hidden ) {
			place( event );
		}
	} );
	chart.addEventListener( 'pointerout', ( event ) => {
		if ( event.target.closest( '[data-tip]' ) ) {
			tip.hidden = true;
		}
	} );
} );
