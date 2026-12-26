/**
 * Progress Chart: fill the dials and count the numbers up when scrolled into view.
 */
import { animateOnView } from '../../../shared/count-up';

document
	.querySelectorAll( '.wpbb-progress-chart.is-animated' )
	.forEach( ( root ) => {
		const armed = animateOnView( root, () => {
			window.requestAnimationFrame( () =>
				root.classList.add( 'is-visible' )
			);
		} );
		if ( armed ) {
			root.classList.add( 'is-armed' );
		}
	} );
