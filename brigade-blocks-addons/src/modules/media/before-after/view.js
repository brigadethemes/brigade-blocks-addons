/**
 * Before / After — moves the divider by dragging (mouse, touch, pen), by keyboard
 * (the native range input) and, optionally, by simply moving the mouse.
 */
( function () {
	'use strict';

	function init( root ) {
		const frame = root.querySelector( '.wpbb-ba__frame' );
		const range = root.querySelector( '.wpbb-ba__range' );
		if ( ! frame || ! range ) {
			return;
		}
		const vertical = root.getAttribute( 'data-orientation' ) === 'vertical';
		const follow = root.getAttribute( 'data-follow' ) === '1';
		let dragging = false;

		function set( pct ) {
			pct = Math.max( 0, Math.min( 100, pct ) );
			root.style.setProperty( '--wpbb-ba-pos', pct + '%' );
			range.value = Math.round( pct );
			range.setAttribute( 'aria-valuetext', Math.round( pct ) + '%' );
		}

		function fromPointer( e ) {
			const box = frame.getBoundingClientRect();
			set(
				vertical
					? ( ( e.clientY - box.top ) / box.height ) * 100
					: ( ( e.clientX - box.left ) / box.width ) * 100
			);
		}

		range.addEventListener( 'input', function () {
			set( parseFloat( range.value ) );
		} );

		frame.addEventListener( 'pointerdown', function ( e ) {
			dragging = true;
			frame.setPointerCapture( e.pointerId );
			fromPointer( e );
		} );
		frame.addEventListener( 'pointermove', function ( e ) {
			if ( dragging || ( follow && e.pointerType === 'mouse' ) ) {
				fromPointer( e );
			}
		} );
		frame.addEventListener( 'pointerup', function () {
			dragging = false;
		} );
		frame.addEventListener( 'pointercancel', function () {
			dragging = false;
		} );

		set( parseFloat( range.value ) );
	}

	function boot() {
		document.querySelectorAll( '[data-wpbb-ba]' ).forEach( init );
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
