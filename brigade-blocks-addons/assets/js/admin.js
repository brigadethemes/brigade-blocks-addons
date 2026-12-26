/**
 * Brigade Blocks settings screen: module switch state, bulk block toggles and
 * saving over AJAX. Progressive enhancement only — without it the form posts
 * to options.php. Navigation, unsaved changes and messages come from btds/btds.js.
 */
( function () {
	const config = window.wpbbAdmin;
	const kit = window.BTDS && window.BTDS.BlocksAddons;
	const form = document.querySelector( '[data-wpbb-settings-form]' );
	if ( ! form ) {
		return;
	}

	const modules = Array.from( form.querySelectorAll( '[data-wpbb-module]' ) );

	const showStates = () => {
		modules.forEach( ( card ) => {
			const toggle = card.querySelector( '[data-wpbb-module-toggle]' );
			card.classList.toggle( 'is-off', ! toggle.checked );
		} );
	};

	form.addEventListener( 'change', showStates );
	// The boxes get their old values back right after this event.
	form.addEventListener( 'reset', () => window.setTimeout( showStates ) );

	modules.forEach( ( card ) => {
		card.querySelectorAll( '[data-wpbb-bulk]' ).forEach( ( button ) => {
			button.addEventListener( 'click', () => {
				const on = button.dataset.wpbbBulk === 'on';
				// Locked Pro blocks are disabled and stay untouched.
				card.querySelectorAll( '[data-wpbb-block]' ).forEach(
					( box ) => {
						box.checked = on;
					}
				);
				form.dispatchEvent( new Event( 'change', { bubbles: true } ) );
			} );
		} );
	} );

	/* ---------- Sidebar: the section on screen is the current one ---------- */

	const links = Array.from(
		document.querySelectorAll( '.wpbb-admin .btds-nav a[href^="#wpbb-"]' )
	);
	const sections = links
		.map( ( link ) =>
			document.getElementById( link.getAttribute( 'href' ).slice( 1 ) )
		)
		.filter( Boolean );
	const setCurrent = ( id ) => {
		links.forEach( ( link ) => {
			const current = link.getAttribute( 'href' ) === '#' + id;
			link.classList.toggle( 'is-current', current );
			if ( current ) {
				link.setAttribute( 'aria-current', 'true' );
			} else {
				link.removeAttribute( 'aria-current' );
			}
		} );
	};
	const followScroll = () => {
		const line = window.innerHeight * 0.4;
		const atEnd =
			window.innerHeight + window.scrollY >=
			document.documentElement.scrollHeight - 2;
		const passed = sections.filter(
			( section ) => section.getBoundingClientRect().top <= line
		);
		const current = atEnd
			? sections[ sections.length - 1 ]
			: passed.pop() || sections[ 0 ];
		setCurrent( current.id );
	};
	if ( sections.length ) {
		window.addEventListener( 'scroll', followScroll, { passive: true } );
		followScroll();
	}

	/* ---------- Saving ---------- */

	if ( ! config || ! kit || ! window.fetch || ! window.FormData ) {
		return;
	}
	const button = form.querySelector( '.btds-savebar button[type="submit"]' );

	const applyStats = ( data ) => {
		[ 'activeModules', 'activeBlocks' ].forEach( ( key ) => {
			const el = document.querySelector(
				`[data-wpbb-stat="${ key }"] .btds-stat__value`
			);
			if ( el && key in data ) {
				el.textContent = String( data[ key ] );
			}
		} );
		Object.entries( data.moduleMeta || {} ).forEach(
			( [ slug, label ] ) => {
				const meta = form.querySelector(
					`[data-wpbb-module="${ slug }"] [data-wpbb-module-meta]`
				);
				if ( meta ) {
					meta.textContent = label;
				}
			}
		);
	};

	form.addEventListener( 'submit', ( event ) => {
		event.preventDefault();
		if ( button.disabled ) {
			return;
		}

		const body = new FormData( form );
		// The Settings API fields posted to options.php are not needed here.
		[ 'option_page', '_wpnonce', '_wp_http_referer' ].forEach( ( key ) =>
			body.delete( key )
		);
		body.set( 'action', config.action );
		body.set( 'nonce', config.nonce );

		// What is being saved. Discard goes back to this, not to what the page loaded with.
		const boxes = Array.from(
			form.querySelectorAll(
				'input[type="checkbox"], input[type="radio"]'
			)
		);
		const sent = boxes.map( ( box ) => box.checked );
		const label = button.textContent;

		button.disabled = true;
		button.setAttribute( 'aria-busy', 'true' );
		button.textContent = config.i18n.saving;

		fetch( config.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body,
		} )
			.then( ( response ) =>
				response.json().catch( () => ( { success: false } ) )
			)
			.then( ( json ) => {
				if ( ! json || ! json.success ) {
					throw new Error(
						( json && json.data && json.data.message ) ||
							config.i18n.error
					);
				}
				applyStats( json.data );
				// Changes made while it was saving stay marked as unsaved.
				const now = boxes.map( ( box ) => box.checked );
				boxes.forEach( ( box, i ) => {
					box.defaultChecked = sent[ i ];
					box.checked = sent[ i ];
				} );
				kit.markClean( form );
				boxes.forEach( ( box, i ) => {
					box.checked = now[ i ];
				} );
				form.dispatchEvent( new Event( 'change', { bubbles: true } ) );
				kit.toast( 'success', json.data.message || config.i18n.saved );
			} )
			.catch( ( error ) => {
				kit.toast(
					'error',
					error && error.message ? error.message : config.i18n.error
				);
			} )
			.finally( () => {
				button.disabled = false;
				button.removeAttribute( 'aria-busy' );
				button.textContent = label;
			} );
	} );
} )();
