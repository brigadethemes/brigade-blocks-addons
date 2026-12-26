/**
 * Brigade Blocks — Posts AJAX Load More, Infinite Scroll and Filter.
 *
 * Talks to GET /wpbb/v1/posts (public, read-only). Results are announced in a polite
 * live region; after "Load more", focus moves to the first new post so keyboard users
 * continue where they were. No dependencies.
 */
( function () {
	'use strict';

	const config = window.wpbbPosts || {};
	const i18n = config.i18n || {};

	function init( root ) {
		const items = root.querySelector( ':scope > .wpbb-posts__items' );
		const more = root.querySelector( ':scope > .wpbb-posts__more' );
		const button = more && more.querySelector( '.wpbb-posts__load' );
		const sentinel = more && more.querySelector( '.wpbb-posts__sentinel' );
		const status = root.querySelector( ':scope > [role="status"]' );
		const filterBtns = root.querySelectorAll(
			':scope > .wpbb-posts__filter .wpbb-posts__filter-btn'
		);
		const paging = root.getAttribute( 'data-paging' );
		const state = {
			page: 1,
			term: 0,
			hasMore: root.getAttribute( 'data-has-more' ) === '1',
			loading: false,
		};

		function announce( text ) {
			if ( status ) {
				status.textContent = '';
				// A fresh text node so screen readers re-announce identical messages.
				window.setTimeout( function () {
					status.textContent = text;
				}, 50 );
			}
		}

		function syncMore() {
			if ( more ) {
				more.hidden = paging === 'none' || ! state.hasMore;
			}
		}

		function request( page, term ) {
			const url = new URL( config.endpoint, window.location.href );
			url.searchParams.set(
				'attrs',
				root.getAttribute( 'data-wpbb-posts' )
			);
			url.searchParams.set( 'page', String( page ) );
			url.searchParams.set( 'term', String( term ) );
			url.searchParams.set(
				'post',
				root.getAttribute( 'data-post' ) || '0'
			);
			return fetch( url.toString(), {
				credentials: 'same-origin',
				headers: { Accept: 'application/json' },
			} ).then( function ( r ) {
				if ( ! r.ok ) {
					throw new Error( r.status );
				}
				return r.json();
			} );
		}

		function load( page, term, append ) {
			if ( state.loading ) {
				return;
			}
			state.loading = true;
			root.classList.add( 'is-loading' );
			root.setAttribute( 'aria-busy', 'true' );
			if ( button ) {
				button.setAttribute( 'aria-busy', 'true' );
			}

			request( page, term )
				.then( function ( data ) {
					state.page = page;
					state.term = term;
					state.hasMore = !! data.hasMore;

					if ( append ) {
						const marker = items.lastElementChild;
						items.insertAdjacentHTML( 'beforeend', data.html );
						announce(
							( i18n.loaded || '%d more posts loaded.' ).replace(
								'%d',
								data.count
							)
						);
						const first = marker
							? marker.nextElementSibling
							: items.firstElementChild;
						const link =
							first &&
							first.querySelector( '.wpbb-post__title a' );
						if (
							link &&
							button &&
							button.ownerDocument.activeElement === button
						) {
							link.focus();
						}
					} else {
						if ( data.html ) {
							items.innerHTML = data.html; // Server-rendered, escaped card markup.
						} else {
							const empty = document.createElement( 'p' );
							empty.className = 'wpbb-posts__empty';
							empty.textContent = i18n.none || 'No posts found.';
							items.replaceChildren( empty );
						}
						announce(
							data.count
								? ( i18n.showing || 'Showing %s.' ).replace(
										'%s',
										data.count
								  )
								: i18n.none || 'No posts found.'
						);
					}
					syncMore();
				} )
				.catch( function () {
					announce( i18n.error || 'Could not load posts.' );
				} )
				.then( function () {
					state.loading = false;
					root.classList.remove( 'is-loading' );
					root.removeAttribute( 'aria-busy' );
					if ( button ) {
						button.removeAttribute( 'aria-busy' );
					}
				} );
		}

		if ( button ) {
			button.addEventListener( 'click', function () {
				load( state.page + 1, state.term, true );
			} );
		}

		if ( sentinel && 'IntersectionObserver' in window ) {
			new IntersectionObserver(
				function ( entries ) {
					if (
						entries[ 0 ].isIntersecting &&
						state.hasMore &&
						! state.loading
					) {
						load( state.page + 1, state.term, true );
					}
				},
				{ rootMargin: '400px 0px' }
			).observe( sentinel );
		}

		Array.prototype.forEach.call( filterBtns, function ( btn ) {
			btn.addEventListener( 'click', function () {
				Array.prototype.forEach.call( filterBtns, function ( b ) {
					const on = b === btn;
					b.classList.toggle( 'is-active', on );
					b.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				} );
				load(
					1,
					parseInt( btn.getAttribute( 'data-term' ), 10 ) || 0,
					false
				);
			} );
		} );

		syncMore();
	}

	function boot() {
		if ( ! config.endpoint ) {
			return;
		}
		document
			.querySelectorAll( '.wpbb-posts[data-wpbb-posts]' )
			.forEach( init );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
