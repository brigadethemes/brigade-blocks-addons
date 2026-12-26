/**
 * Statistics Cards: count the numbers up when scrolled into view.
 */
import { animateOnView } from '../../../shared/count-up';

document
	.querySelectorAll( '.wpbb-stats.is-animated' )
	.forEach( ( root ) => animateOnView( root ) );
