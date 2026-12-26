/**
 * Counter: count up once, when the number scrolls into view. No dependencies.
 */
import formatNumber from './format';

const reduceMotion = window.matchMedia(
	'(prefers-reduced-motion: reduce)'
).matches;

function run( el ) {
	const start = parseFloat( el.dataset.start ) || 0;
	const end = parseFloat( el.dataset.end ) || 0;
	const decimals = parseInt( el.dataset.decimals, 10 ) || 0;
	const separator = el.dataset.separator ?? ',';
	const duration = parseInt( el.dataset.duration, 10 ) || 2000;
	const t0 = performance.now();

	const frame = ( now ) => {
		const p = Math.min( 1, ( now - t0 ) / duration );
		const eased = 1 - Math.pow( 1 - p, 3 ); // ease-out cubic
		el.textContent = formatNumber(
			start + ( end - start ) * eased,
			decimals,
			separator
		);
		if ( p < 1 ) {
			requestAnimationFrame( frame );
		}
	};
	requestAnimationFrame( frame );
}

function boot() {
	if ( reduceMotion || ! ( 'IntersectionObserver' in window ) ) {
		return; // The final number is already rendered.
	}
	const values = document.querySelectorAll(
		'.wpbb-counter__value[data-end]'
	);
	const observer = new IntersectionObserver(
		( entries ) => {
			entries.forEach( ( entry ) => {
				if ( entry.isIntersecting ) {
					observer.unobserve( entry.target );
					run( entry.target );
				}
			} );
		},
		{ threshold: 0.4 }
	);
	values.forEach( ( el ) => {
		// Reserve the final width so the layout doesn't shift while counting.
		el.style.minWidth = `${ el.getBoundingClientRect().width }px`;
		el.textContent = formatNumber(
			parseFloat( el.dataset.start ) || 0,
			parseInt( el.dataset.decimals, 10 ) || 0,
			el.dataset.separator ?? ','
		);
		observer.observe( el );
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', boot );
} else {
	boot();
}
