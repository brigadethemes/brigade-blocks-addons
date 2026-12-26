/**
 * Login Form: switch between the login, register and lost-password panels, and
 * submit without reloading the page. Anything unexpected — a stale nonce from a
 * cached page, a plugin that answers with HTML (e.g. two-factor), a network
 * error — falls back to a normal submit to wp-login.php, which always works.
 */

/**
 * Show one panel of a Login Form block.
 *
 * @param {Element} root  Block root.
 * @param {string}  panel Panel name.
 */
function showPanel( root, panel ) {
	let target = null;
	root.querySelectorAll( '.wpbb-account__panel' ).forEach( ( el ) => {
		const on = el.dataset.panel === panel;
		el.hidden = ! on;
		if ( on ) {
			target = el;
		}
	} );
	if ( target ) {
		const message = target.querySelector( '.wpbb-account__message' );
		if ( message ) {
			message.hidden = true;
		}
		target.querySelector( 'input:not([type="hidden"])' )?.focus();
	}
}

/**
 * Show a message in a form.
 *
 * @param {HTMLFormElement} form    Form.
 * @param {string}          html    Message (already filtered by the server).
 * @param {boolean}         success Success or error.
 */
function showMessage( form, html, success ) {
	const box = form.querySelector( '.wpbb-account__message' );
	box.innerHTML = html;
	box.classList.toggle( 'is-success', success );
	box.classList.toggle( 'is-error', ! success );
	box.hidden = false;
}

/**
 * Submit the form the classic way (to wp-login.php).
 *
 * @param {HTMLFormElement} form Form.
 */
function submitNatively( form ) {
	HTMLFormElement.prototype.submit.call( form );
}

document.addEventListener( 'click', ( event ) => {
	const link = event.target.closest( '.wpbb-account [data-wpbb-switch]' );
	if ( ! link ) {
		return;
	}
	event.preventDefault();
	showPanel( link.closest( '.wpbb-account' ), link.dataset.wpbbSwitch );
} );

document.addEventListener( 'submit', async ( event ) => {
	const form = event.target;
	if (
		! form.matches?.( '.wpbb-account__form[data-endpoint]' ) ||
		event.defaultPrevented
	) {
		return;
	}
	event.preventDefault();

	const button = form.querySelector( '.wpbb-account__button' );
	button.disabled = true;
	form.setAttribute( 'aria-busy', 'true' );

	let data = null;
	try {
		const response = await fetch( form.dataset.endpoint, {
			method: 'POST',
			body: new FormData( form ),
			credentials: 'same-origin',
			headers: { Accept: 'application/json' },
		} );
		data = await response.json();
	} catch ( e ) {
		data = null;
	}

	if (
		! data ||
		typeof data.success !== 'boolean' ||
		data.code === 'wpbb_retry'
	) {
		submitNatively( form );
		return;
	}

	button.disabled = false;
	form.removeAttribute( 'aria-busy' );
	showMessage( form, data.message || '', data.success );

	if ( data.success ) {
		if ( data.redirect ) {
			window.location.assign( data.redirect );
			return;
		}
		form.reset();
	} else {
		const password = form.querySelector( 'input[type="password"]' );
		if ( password ) {
			password.value = '';
		}
	}
} );
