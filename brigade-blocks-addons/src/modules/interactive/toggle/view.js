/**
 * Content Toggle: switch between the two panels. No dependencies.
 * @param {Element} root
 * @param {number}  index
 */
function show( root, index ) {
	const control = root.querySelector( ':scope > .wpbb-toggle__control' );
	control.querySelectorAll( '.wpbb-toggle__label' ).forEach( ( label ) => {
		const on = Number( label.dataset.wpbbToggle ) === index;
		label.classList.toggle( 'is-active', on );
		label.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
	} );
	const sw = control.querySelector( '.wpbb-toggle__switch' );
	if ( sw ) {
		sw.setAttribute( 'aria-checked', index === 1 ? 'true' : 'false' );
	}
	root.querySelectorAll(
		':scope > .wpbb-toggle__panels > .wpbb-toggle__panel'
	).forEach( ( panel, i ) => {
		if ( i === index ) {
			panel.removeAttribute( 'hidden' );
		} else {
			panel.setAttribute( 'hidden', 'until-found' );
		}
	} );
	root.dataset.active = String( index );
}

document.addEventListener( 'click', ( event ) => {
	const trigger = event.target.closest(
		'.wpbb-toggle__control [data-wpbb-toggle]'
	);
	if ( ! trigger ) {
		return;
	}
	const root = trigger.closest( '.wpbb-toggle' );
	const current = Number( root.dataset.active || 0 );
	const value = trigger.dataset.wpbbToggle;
	show( root, value === 'switch' ? 1 - current : Number( value ) );
} );

// Find-in-page revealed the hidden panel.
document.addEventListener(
	'beforematch',
	( event ) => {
		const panel =
			event.target.closest &&
			event.target.closest( '.wpbb-toggle__panel' );
		if ( panel ) {
			const root = panel.closest( '.wpbb-toggle' );
			const panels = [
				...root.querySelectorAll(
					':scope > .wpbb-toggle__panels > .wpbb-toggle__panel'
				),
			];
			show( root, panels.indexOf( panel ) );
		}
	},
	true
);
