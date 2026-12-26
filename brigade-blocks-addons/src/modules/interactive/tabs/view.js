/**
 * Tabs: WAI-ARIA tabs pattern — click, arrow keys, Home/End, deep links (#panel-id)
 * and find-in-page (beforematch on hidden="until-found" panels). No dependencies.
 */
const HIDDEN = 'until-found';

function activate( root, tab, { focus = false } = {} ) {
	const tabs = [
		...root.querySelectorAll( ':scope > .wpbb-tabs__list > [role="tab"]' ),
	];
	tabs.forEach( ( t ) => {
		const selected = t === tab;
		t.setAttribute( 'aria-selected', selected ? 'true' : 'false' );
		t.tabIndex = selected ? 0 : -1;
		t.classList.toggle( 'is-active', selected );
		const panel = document.getElementById(
			t.getAttribute( 'aria-controls' )
		);
		if ( panel ) {
			if ( selected ) {
				panel.removeAttribute( 'hidden' );
			} else {
				panel.setAttribute( 'hidden', HIDDEN );
			}
		}
	} );
	if ( focus ) {
		tab.focus();
	}
}

function init( root ) {
	const list = root.querySelector( ':scope > .wpbb-tabs__list' );
	if ( ! list ) {
		return;
	}
	const vertical = list.getAttribute( 'aria-orientation' ) === 'vertical';

	list.addEventListener( 'click', ( event ) => {
		const tab = event.target.closest( '[role="tab"]' );
		if ( tab && list.contains( tab ) ) {
			activate( root, tab );
		}
	} );

	list.addEventListener( 'keydown', ( event ) => {
		const tabs = [ ...list.querySelectorAll( ':scope > [role="tab"]' ) ];
		const index = tabs.indexOf( list.ownerDocument.activeElement );
		if ( index === -1 ) {
			return;
		}
		const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
		const next = vertical ? 'ArrowDown' : 'ArrowRight';
		let target = null;
		if ( event.key === next ) {
			target = tabs[ ( index + 1 ) % tabs.length ];
		} else if ( event.key === prev ) {
			target = tabs[ ( index - 1 + tabs.length ) % tabs.length ];
		} else if ( event.key === 'Home' ) {
			target = tabs[ 0 ];
		} else if ( event.key === 'End' ) {
			target = tabs[ tabs.length - 1 ];
		}
		if ( target ) {
			event.preventDefault();
			activate( root, target, { focus: true } );
		}
	} );

	// Find-in-page revealed a hidden panel: switch to its tab.
	root.querySelectorAll(
		':scope > .wpbb-tabs__panels > [role="tabpanel"]'
	).forEach( ( panel ) => {
		panel.addEventListener( 'beforematch', () => {
			const tab = list.querySelector(
				`[aria-controls="${ CSS.escape( panel.id ) }"]`
			);
			if ( tab ) {
				activate( root, tab );
			}
		} );
	} );
}

function openFromHash() {
	if ( ! window.location.hash ) {
		return;
	}
	const target = document.getElementById(
		decodeURIComponent( window.location.hash.slice( 1 ) )
	);
	const panel =
		target && target.closest( '.wpbb-tabs__panels > [role="tabpanel"]' );
	if ( ! panel ) {
		return;
	}
	const root = panel.closest( '.wpbb-tabs' );
	const tab = root.querySelector(
		`[aria-controls="${ CSS.escape( panel.id ) }"]`
	);
	if ( tab ) {
		activate( root, tab );
		target.scrollIntoView( { block: 'start' } );
	}
}

function boot() {
	document.querySelectorAll( '.wpbb-tabs' ).forEach( init );
	openFromHash();
	window.addEventListener( 'hashchange', openFromHash );
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', boot );
} else {
	boot();
}
