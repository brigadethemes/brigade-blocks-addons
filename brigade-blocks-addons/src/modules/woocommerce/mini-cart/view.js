/**
 * Mini Cart drawer: open/close, Escape and backdrop to close, focus kept inside
 * while open and returned to the cart button afterwards. Optionally opens after an
 * AJAX add to cart (WooCommerce's jQuery `added_to_cart` event).
 */
const FOCUSABLE =
	'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let openRoot = null;

function open( root ) {
	if ( openRoot && openRoot !== root ) {
		close( openRoot );
	}
	const drawer = root.querySelector( '.wpbb-minicart__drawer' );
	drawer.hidden = false;
	root.querySelector( '.wpbb-minicart__toggle' ).setAttribute(
		'aria-expanded',
		'true'
	);
	document.documentElement.classList.add( 'wpbb-minicart-open' );
	// Next frame so the opening transition runs.
	requestAnimationFrame( () => drawer.classList.add( 'is-open' ) );
	drawer.querySelector( '.wpbb-minicart__panel' ).focus();
	openRoot = root;
}

function close( root, restoreFocus = true ) {
	const drawer = root.querySelector( '.wpbb-minicart__drawer' );
	const toggle = root.querySelector( '.wpbb-minicart__toggle' );
	drawer.classList.remove( 'is-open' );
	drawer.hidden = true;
	toggle.setAttribute( 'aria-expanded', 'false' );
	document.documentElement.classList.remove( 'wpbb-minicart-open' );
	if ( restoreFocus ) {
		toggle.focus();
	}
	openRoot = null;
}

document.addEventListener( 'click', ( event ) => {
	const toggle = event.target.closest(
		'[data-wpbb-minicart] > .wpbb-minicart__toggle'
	);
	if ( toggle ) {
		event.preventDefault();
		open( toggle.parentElement );
		return;
	}
	if ( openRoot && event.target.closest( '[data-wpbb-minicart-close]' ) ) {
		close( openRoot );
	}
} );

document.addEventListener( 'keydown', ( event ) => {
	if ( ! openRoot ) {
		return;
	}
	if ( event.key === 'Escape' ) {
		close( openRoot );
		return;
	}
	if ( event.key !== 'Tab' ) {
		return;
	}
	// Keep focus inside the open drawer.
	const panel = openRoot.querySelector( '.wpbb-minicart__panel' );
	const items = [ ...panel.querySelectorAll( FOCUSABLE ) ].filter(
		( el ) => el.offsetParent !== null
	);
	if ( ! items.length ) {
		event.preventDefault();
		return;
	}
	const first = items[ 0 ];
	const last = items[ items.length - 1 ];
	const active = panel.ownerDocument.activeElement;
	if ( event.shiftKey && ( active === first || active === panel ) ) {
		event.preventDefault();
		last.focus();
	} else if ( ! event.shiftKey && active === last ) {
		event.preventDefault();
		first.focus();
	}
} );

// Space on the link-styled toggle acts like a button.
document.addEventListener( 'keydown', ( event ) => {
	if (
		event.key === ' ' &&
		event.target.matches( '[data-wpbb-minicart] > .wpbb-minicart__toggle' )
	) {
		event.preventDefault();
		open( event.target.parentElement );
	}
} );

// WooCommerce announces AJAX adds through jQuery, which may load after this script.
function listenForAdds() {
	if ( ! window.jQuery ) {
		return;
	}
	window.jQuery( document.body ).on( 'added_to_cart', () => {
		const root = document.querySelector(
			'[data-wpbb-minicart][data-open-on-add]'
		);
		if ( root && ! openRoot ) {
			open( root );
		}
	} );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', listenForAdds );
} else {
	listenForAdds();
}
