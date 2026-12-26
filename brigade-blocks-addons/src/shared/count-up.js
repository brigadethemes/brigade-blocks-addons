/**
 * Count a number up from zero once its element scrolls into view.
 *
 * Elements carry the final value as text (so the number is right without
 * JavaScript) and data-count-to / data-decimals. Nothing animates for visitors
 * who prefer reduced motion, or when the element is already on screen at load.
 */
const DURATION = 1200;

/**
 * Format like the server did (locale grouping, fixed decimals).
 *
 * @param {number} value    Value.
 * @param {number} decimals Decimals.
 * @return {string} Text.
 */
const format = ( value, decimals ) =>
	value.toLocaleString( document.documentElement.lang || undefined, {
		minimumFractionDigits: decimals,
		maximumFractionDigits: decimals,
	} );

/**
 * @param {Element} element Element with data-count-to.
 */
function run( element ) {
	const to = parseFloat( element.dataset.countTo );
	const decimals = parseInt( element.dataset.decimals || '0', 10 );
	const final = element.textContent;
	const start = performance.now();
	const step = ( now ) => {
		const t = Math.min( 1, ( now - start ) / DURATION );
		const eased = 1 - Math.pow( 1 - t, 3 );
		element.textContent = t < 1 ? format( to * eased, decimals ) : final;
		if ( t < 1 ) {
			window.requestAnimationFrame( step );
		}
	};
	window.requestAnimationFrame( step );
}

/**
 * Prepare count-ups inside a root and start them when visible.
 *
 * @param {Element}  root      Container.
 * @param {Function} onVisible Called once the root is visible (for other effects).
 * @return {boolean} Whether the root is animated.
 */
export function animateOnView( root, onVisible = () => {} ) {
	const reduce = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;
	const below = root.getBoundingClientRect().top > window.innerHeight * 0.75;
	if ( reduce || ! below || ! ( 'IntersectionObserver' in window ) ) {
		return false;
	}
	const numbers = [ ...root.querySelectorAll( '[data-count-to]' ) ];
	numbers.forEach( ( el ) => {
		el.dataset.final = el.textContent;
		el.textContent = format(
			0,
			parseInt( el.dataset.decimals || '0', 10 )
		);
	} );
	const observer = new window.IntersectionObserver(
		( entries ) => {
			if ( entries.some( ( e ) => e.isIntersecting ) ) {
				observer.disconnect();
				numbers.forEach( ( el ) => {
					el.textContent = el.dataset.final;
					run( el );
				} );
				onVisible();
			}
		},
		{ threshold: 0.3 }
	);
	observer.observe( root );
	return true;
}
