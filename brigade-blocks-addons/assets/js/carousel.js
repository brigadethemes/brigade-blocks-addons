/**
 * Brigade Blocks — shared carousel / slider (Posts, Gallery, Video Gallery, Slider).
 *
 * Progressive enhancement over a native scroll-snap row, which already swipes and
 * scrolls without this script: arrows, dots, slide labels and optional autoplay.
 * Autoplay pauses on hover/focus, has a pause button, and never runs for visitors who
 * prefer reduced motion. No dependencies.
 *
 * Markup (built by wpbb_carousel_controls() in PHP):
 *   [data-wpbb-carousel]            root; data-autoplay="ms|0", data-loop="1|0",
 *                                   data-effect="fade" (optional: slides cross-fade in
 *                                   place instead of scrolling; the active one gets
 *                                   .is-active, the others are inert)
 *     [data-wpbb-track]             the scrolling row; its visible children are slides
 *     [data-wpbb-controls][hidden]  shown once the script runs
 *       [data-wpbb-pause] [data-wpbb-dots] [data-wpbb-prev] [data-wpbb-next]
 */
( function () {
	'use strict';

	const reduceMotion = window.matchMedia(
		'(prefers-reduced-motion: reduce)'
	).matches;

	function init( root ) {
		if ( root.wpbbCarousel ) {
			return;
		}
		const track = root.querySelector( '[data-wpbb-track]' );
		if ( ! track ) {
			return;
		}
		const controls = root.querySelector( '[data-wpbb-controls]' );
		const dotsWrap =
			controls && controls.querySelector( '[data-wpbb-dots]' );
		const prev = controls && controls.querySelector( '[data-wpbb-prev]' );
		const next = controls && controls.querySelector( '[data-wpbb-next]' );
		const pause = controls && controls.querySelector( '[data-wpbb-pause]' );
		const loop = root.getAttribute( 'data-loop' ) === '1';
		const delay = parseInt( root.getAttribute( 'data-autoplay' ), 10 ) || 0;
		const fade = root.getAttribute( 'data-effect' ) === 'fade';
		let active = 0;
		let slides = [];
		let dots = [];
		let timer = null;
		let userPaused = false;
		let hovering = false;

		function collect() {
			slides = Array.prototype.slice
				.call( track.children )
				.filter( function ( el ) {
					return ! el.hidden && el.offsetParent !== null;
				} );
			slides.forEach( function ( slide, i ) {
				slide.setAttribute( 'role', 'group' );
				slide.setAttribute( 'aria-roledescription', 'slide' );
				slide.setAttribute(
					'aria-label',
					i + 1 + ' / ' + slides.length
				);
			} );
		}

		function step() {
			return slides.length > 1
				? slides[ 1 ].offsetLeft - slides[ 0 ].offsetLeft
				: track.clientWidth;
		}

		// Last index that can sit at the start of the viewport.
		function maxIndex() {
			if ( fade ) {
				return Math.max( 0, slides.length - 1 );
			}
			const perView = Math.max(
				1,
				Math.round( track.clientWidth / ( step() || 1 ) )
			);
			return Math.max( 0, slides.length - perView );
		}

		function current() {
			if ( fade ) {
				return Math.min( active, maxIndex() );
			}
			return Math.min(
				maxIndex(),
				Math.round( track.scrollLeft / ( step() || 1 ) )
			);
		}

		function goTo( i ) {
			if ( ! slides.length ) {
				return;
			}
			const max = maxIndex();
			if ( i > max ) {
				i = loop ? 0 : max;
			} else if ( i < 0 ) {
				i = loop ? max : 0;
			}
			if ( fade ) {
				active = i;
				show();
				update();
				return;
			}
			track.scrollTo( {
				left: slides[ i ].offsetLeft - slides[ 0 ].offsetLeft,
				behavior: reduceMotion ? 'auto' : 'smooth',
			} );
		}

		// Fade: only the active slide is visible and reachable.
		function show() {
			slides.forEach( function ( slide, n ) {
				const on = n === active;
				slide.classList.toggle( 'is-active', on );
				if ( on ) {
					slide.removeAttribute( 'inert' );
				} else {
					slide.setAttribute( 'inert', '' );
				}
			} );
		}

		function buildDots() {
			if ( ! dotsWrap ) {
				return;
			}
			const label =
				dotsWrap.getAttribute( 'data-label' ) || 'Go to slide %d';
			dotsWrap.innerHTML = '';
			dots = [];
			for ( let i = 0; i <= maxIndex(); i++ ) {
				const dot = document.createElement( 'button' );
				dot.type = 'button';
				dot.className = 'wpbb-carousel__dot';
				dot.setAttribute( 'aria-label', label.replace( '%d', i + 1 ) );
				dot.addEventListener( 'click', goTo.bind( null, i ) );
				dotsWrap.appendChild( dot );
				dots.push( dot );
			}
		}

		function update() {
			const i = current();
			dots.forEach( function ( dot, d ) {
				dot.setAttribute( 'aria-current', d === i ? 'true' : 'false' );
			} );
			if ( ! loop ) {
				if ( prev ) {
					prev.disabled = i <= 0;
				}
				if ( next ) {
					next.disabled = i >= maxIndex();
				}
			}
			if ( controls ) {
				// Nothing to page through (everything fits): no controls.
				controls.hidden = maxIndex() === 0;
			}
		}

		function refresh() {
			collect();
			if ( fade ) {
				active = Math.min( active, Math.max( 0, slides.length - 1 ) );
				show();
				root.setAttribute( 'data-wpbb-ready', '' );
			}
			buildDots();
			update();
		}

		// Autoplay.
		function stop() {
			if ( timer ) {
				clearInterval( timer );
				timer = null;
			}
		}
		function start() {
			stop();
			if (
				delay &&
				! reduceMotion &&
				! userPaused &&
				! hovering &&
				! document.hidden
			) {
				timer = setInterval( function () {
					goTo( current() + 1 );
				}, delay );
			}
		}

		if ( prev ) {
			prev.addEventListener( 'click', function () {
				goTo( current() - 1 );
			} );
		}
		if ( next ) {
			next.addEventListener( 'click', function () {
				goTo( current() + 1 );
			} );
		}
		if ( pause ) {
			if ( ! delay || reduceMotion ) {
				pause.remove();
			} else {
				pause.addEventListener( 'click', function () {
					userPaused = ! userPaused;
					pause.classList.toggle( 'is-paused', userPaused );
					pause.setAttribute(
						'aria-label',
						pause.getAttribute(
							userPaused ? 'data-label-play' : 'data-label-pause'
						)
					);
					if ( userPaused ) {
						stop();
					} else {
						start();
					}
				} );
			}
		}

		// Keyboard: arrows move one slide when the track has focus.
		track.addEventListener( 'keydown', function ( e ) {
			if (
				e.target === track &&
				( e.key === 'ArrowRight' || e.key === 'ArrowLeft' )
			) {
				e.preventDefault();
				goTo( current() + ( e.key === 'ArrowRight' ? 1 : -1 ) );
			}
		} );

		let ticking = false;
		track.addEventListener(
			'scroll',
			function () {
				if ( ! ticking ) {
					ticking = true;
					window.requestAnimationFrame( function () {
						ticking = false;
						update();
					} );
				}
			},
			{ passive: true }
		);

		root.addEventListener( 'mouseenter', function () {
			hovering = true;
			stop();
		} );
		root.addEventListener( 'mouseleave', function () {
			hovering = false;
			start();
		} );
		root.addEventListener( 'focusin', function () {
			hovering = true;
			stop();
		} );
		root.addEventListener( 'focusout', function ( e ) {
			if ( ! root.contains( e.relatedTarget ) ) {
				hovering = false;
				start();
			}
		} );
		document.addEventListener( 'visibilitychange', function () {
			if ( document.hidden ) {
				stop();
			} else {
				start();
			}
		} );

		if ( 'ResizeObserver' in window ) {
			new ResizeObserver( function () {
				buildDots();
				update();
			} ).observe( track );
		}

		// Other scripts (e.g. a gallery filter) can ask the carousel to re-read its slides.
		root.addEventListener( 'wpbb:carousel-refresh', function () {
			track.scrollLeft = 0;
			active = 0;
			refresh();
		} );

		root.wpbbCarousel = { refresh, goTo };
		refresh();
		start();
	}

	function boot() {
		document.querySelectorAll( '[data-wpbb-carousel]' ).forEach( init );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
