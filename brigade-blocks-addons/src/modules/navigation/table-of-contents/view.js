/**
 * Table of Contents — progressive enhancement. The links already work without this
 * script. It:
 * 1. gives a heading the id its link expects when the server could not (e.g. the
 *    block sits in a template rather than in the post), matching by heading text;
 * 2. highlights the link of the section being read (data-wpbb-toc-spy="1"), with
 *    aria-current="location".
 */
( function () {
	function text( el ) {
		return ( el.textContent || '' ).replace( /\s+/g, ' ' ).trim();
	}

	function init( toc ) {
		if ( toc.wpbbToc ) {
			return;
		}
		toc.wpbbToc = true;

		const links = Array.prototype.slice.call(
			toc.querySelectorAll( '.wpbb-toc__link' )
		);
		const headings = Array.prototype.slice
			.call( document.querySelectorAll( 'h1, h2, h3, h4, h5, h6' ) )
			.filter( function ( h ) {
				return ! toc.contains( h );
			} );
		const claimed = [];

		const targets = links
			.map( function ( link ) {
				const id = decodeURIComponent(
					link.getAttribute( 'href' ).slice( 1 )
				);
				let target = document.getElementById( id );
				if ( ! target ) {
					target = headings.find( function ( h ) {
						return (
							claimed.indexOf( h ) === -1 &&
							! h.id &&
							text( h ) === text( link )
						);
					} );
					if ( target ) {
						target.id = id;
					}
				}
				if ( target ) {
					claimed.push( target );
				}
				return target ? { link, target } : null;
			} )
			.filter( Boolean );

		if (
			toc.getAttribute( 'data-wpbb-toc-spy' ) !== '1' ||
			! targets.length ||
			! ( 'IntersectionObserver' in window )
		) {
			return;
		}

		const visible = new Set();
		let current = null;

		function setActive( entry ) {
			if ( current === entry ) {
				return;
			}
			if ( current ) {
				current.link.classList.remove( 'is-active' );
				current.link.removeAttribute( 'aria-current' );
			}
			current = entry;
			if ( current ) {
				current.link.classList.add( 'is-active' );
				current.link.setAttribute( 'aria-current', 'location' );
			}
		}

		const observer = new window.IntersectionObserver(
			function ( entries ) {
				entries.forEach( function ( e ) {
					if ( e.isIntersecting ) {
						visible.add( e.target );
					} else {
						visible.delete( e.target );
					}
				} );
				// The first visible heading wins; above all of them, the last one passed.
				let active = targets.find( function ( t ) {
					return visible.has( t.target );
				} );
				if ( ! active ) {
					const passed = targets.filter( function ( t ) {
						return t.target.getBoundingClientRect().top < 0;
					} );
					active = passed[ passed.length - 1 ] || null;
				}
				setActive( active );
			},
			{ rootMargin: '0px 0px -60% 0px' }
		);
		targets.forEach( function ( t ) {
			observer.observe( t.target );
		} );
	}

	function boot() {
		document.querySelectorAll( '[data-wpbb-toc]' ).forEach( init );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
