/**
 * Advanced Search — live results.
 *
 * The input is an ARIA combobox: results appear in a listbox under it, arrow keys
 * move through them (aria-activedescendant), Enter opens the highlighted one, Escape
 * closes the list. Submitting the form still goes to the full search results page.
 */
const DELAY = 250;

/**
 * Build the request URL from the form's current filters.
 *
 * @param {HTMLFormElement} form Form.
 * @param {string}          term Search term.
 * @return {string} URL.
 */
function requestUrl( form, term ) {
	const url = new URL( form.dataset.endpoint, window.location.href );
	url.searchParams.set( 's', term );
	url.searchParams.set( 'per_page', form.dataset.count || '6' );

	let types = form.dataset.types || '';
	const typeSelect = form.querySelector( 'select[data-filter="post_type"]' );
	if ( typeSelect && typeSelect.value ) {
		types = typeSelect.value;
	}
	if ( types ) {
		url.searchParams.set( 'post_type', types );
	}
	form.querySelectorAll( 'select[data-filter="tax"]' ).forEach(
		( select ) => {
			if ( select.value ) {
				url.searchParams.set(
					`tax[${ select.dataset.taxonomy }]`,
					select.value
				);
			}
		}
	);
	return url.toString();
}

function setup( form ) {
	const input = form.querySelector( '.wpbb-search__input' );
	const list = form.querySelector( '.wpbb-search__results' );
	const status = form.querySelector( '[data-status]' );
	let timer = 0;
	let controller = null;
	let active = -1;

	const options = () => [ ...list.querySelectorAll( '[role="option"]' ) ];

	const close = () => {
		list.hidden = true;
		input.setAttribute( 'aria-expanded', 'false' );
		input.removeAttribute( 'aria-activedescendant' );
		active = -1;
	};

	const highlight = ( index ) => {
		const items = options();
		if ( ! items.length ) {
			return;
		}
		active = ( index + items.length ) % items.length;
		items.forEach( ( item, i ) => {
			item.classList.toggle( 'is-active', i === active );
			item.setAttribute(
				'aria-selected',
				i === active ? 'true' : 'false'
			);
		} );
		input.setAttribute( 'aria-activedescendant', items[ active ].id );
		items[ active ].scrollIntoView( { block: 'nearest' } );
	};

	const render = ( data ) => {
		list.textContent = '';
		const results = data.results || [];
		if ( ! results.length ) {
			const empty = document.createElement( 'p' );
			empty.className = 'wpbb-search__empty';
			empty.textContent = form.dataset.labelNone;
			list.append( empty );
		}
		results.forEach( ( result, i ) => {
			const option = document.createElement( 'a' );
			option.className = 'wpbb-search__result';
			option.id = `${ list.id }-${ i }`;
			option.href = result.url;
			option.setAttribute( 'role', 'option' );
			option.setAttribute( 'aria-selected', 'false' );
			option.tabIndex = -1;
			if ( form.dataset.images === '1' ) {
				const media = document.createElement( 'span' );
				media.className = 'wpbb-search__thumb';
				if ( result.image ) {
					const img = document.createElement( 'img' );
					img.src = result.image;
					img.alt = '';
					img.loading = 'lazy';
					media.append( img );
				}
				option.append( media );
			}
			const text = document.createElement( 'span' );
			text.className = 'wpbb-search__text';
			const title = document.createElement( 'span' );
			title.className = 'wpbb-search__title';
			title.textContent = result.title;
			text.append( title );
			if ( result.type ) {
				const type = document.createElement( 'span' );
				type.className = 'wpbb-search__type';
				type.textContent = result.type;
				text.append( type );
			}
			option.append( text );
			list.append( option );
		} );
		if ( data.total > results.length ) {
			const all = document.createElement( 'button' );
			all.type = 'submit';
			all.className = 'wpbb-search__all';
			all.tabIndex = -1;
			all.textContent = form.dataset.labelAll;
			list.append( all );
		}
		list.hidden = false;
		input.setAttribute( 'aria-expanded', 'true' );
		active = -1;
		status.textContent = results.length
			? form.dataset.labelCount.replace( '%d', String( results.length ) )
			: form.dataset.labelNone;
	};

	const search = async () => {
		const term = input.value.trim();
		if ( term.length < 2 ) {
			close();
			return;
		}
		controller?.abort();
		controller = new AbortController();
		form.classList.add( 'is-loading' );
		try {
			const response = await fetch( requestUrl( form, term ), {
				signal: controller.signal,
				headers: { Accept: 'application/json' },
			} );
			if ( response.ok ) {
				render( await response.json() );
			}
		} catch ( e ) {
			// Aborted or offline: the form still submits normally.
		}
		form.classList.remove( 'is-loading' );
	};

	input.addEventListener( 'input', () => {
		clearTimeout( timer );
		timer = setTimeout( search, DELAY );
	} );
	form.querySelectorAll( '.wpbb-search__filter' ).forEach( ( select ) =>
		select.addEventListener( 'change', () => {
			if ( input.value.trim().length >= 2 ) {
				search();
			}
		} )
	);

	input.addEventListener( 'keydown', ( event ) => {
		if ( list.hidden ) {
			return;
		}
		if ( event.key === 'ArrowDown' || event.key === 'ArrowUp' ) {
			event.preventDefault();
			highlight( active + ( event.key === 'ArrowDown' ? 1 : -1 ) );
		} else if ( event.key === 'Escape' ) {
			event.preventDefault();
			close();
		} else if ( event.key === 'Enter' && active >= 0 ) {
			event.preventDefault();
			window.location.assign( options()[ active ].href );
		}
	} );

	document.addEventListener( 'click', ( event ) => {
		if ( ! form.contains( event.target ) ) {
			close();
		}
	} );
	form.addEventListener( 'focusout', ( event ) => {
		if ( ! form.contains( event.relatedTarget ) ) {
			close();
		}
	} );
}

document
	.querySelectorAll( '.wpbb-search__form[data-endpoint]' )
	.forEach( setup );
