/* BTDS 1.2.0 for BlocksAddons. Generated: change the BTDS source, not this file. */
/*
 * BTDS behavior: navigation, forms, tables, overlays, messages. No dependencies.
 *
 * Everything is limited to this plugin's own wrapper, [data-btds="BlocksAddons"], so two
 * BrigadeThemes plugins with different BTDS versions never touch each other's screens.
 * Listeners sit on the document, so content that arrives over AJAX works without setup.
 *
 * API: window.BTDS.BlocksAddons = { version, toast, confirm, open, close, isDirty, setTheme, refresh }
 * Events on the wrapper: btds:dirty, btds:dismiss, btds:bulk, btds:image
 */
( function () {
	'use strict';

	var NS = 'BlocksAddons';
	var SCOPE = '[data-btds="' + NS + '"]';
	var all = window.BTDS = window.BTDS || {};
	if ( all[ NS ] ) {
		return;
	}

	/* ---------- Helpers ---------- */

	function wrapper() {
		return document.querySelector( SCOPE );
	}
	function $$( sel, el ) {
		return Array.prototype.slice.call( ( el || document ).querySelectorAll( sel ) );
	}
	/** The closest match inside our own wrapper, or null. */
	function hit( target, sel ) {
		var el = target && target.closest && target.closest( sel );
		return el && el.closest( SCOPE ) ? el : null;
	}
	function on( type, sel, fn, capture ) {
		document.addEventListener( type, function ( e ) {
			var el = hit( e.target, sel );
			if ( el ) {
				fn( e, el );
			}
		}, !! capture );
	}
	function text( key ) {
		var w = wrapper();
		var words = {};
		try {
			words = JSON.parse( w.getAttribute( 'data-btds-words' ) || '{}' );
		} catch ( e ) {} // eslint-disable-line no-empty
		var fallback = { close: 'Dismiss', cancel: 'Cancel', confirm: 'Continue', title: 'Are you sure?', leave: 'Leave without saving?', leaveText: 'Your changes on this screen will be lost.', leaveButton: 'Leave', table: 'Table', copied: 'Copied', selected: '%d selected', page: 'Page %d', none: 'None selected', show: 'Show', hide: 'Hide', expand: 'Expand menu', collapse: 'Collapse menu' };
		return words[ key ] || fallback[ key ] || '';
	}
	function fire( el, name, detail ) {
		return el.dispatchEvent( new CustomEvent( name, { bubbles: true, cancelable: true, detail: detail } ) );
	}
	function store( key, value ) {
		try {
			if ( undefined === value ) {
				return window.localStorage.getItem( 'btds-' + NS + '-' + key );
			}
			window.localStorage.setItem( 'btds-' + NS + '-' + key, value );
		} catch ( e ) {} // eslint-disable-line no-empty
		return null;
	}
	var SVG = {
		success: '<path d="M20 6 9 17l-5-5"/>',
		error: '<path d="M12 7v6"/><path d="M12 17h.01"/>',
		warning: '<path d="M12 7v6"/><path d="M12 17h.01"/>',
		info: '<path d="M12 7h.01"/><path d="M12 11v6"/>',
		close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
	};
	function icon( name, size ) {
		var span = document.createElement( 'span' );
		span.innerHTML = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SVG[ name ] + '</svg>';
		return span.firstChild;
	}
	function popover( el, show ) {
		if ( el.showPopover ) {
			if ( show !== el.matches( ':popover-open' ) ) {
				el[ show ? 'showPopover' : 'hidePopover' ]();
			}
		} else {
			el.style.display = show ? 'block' : 'none'; // Browsers without the popover API.
		}
	}
	/** Places a floating element next to its button and keeps it on the screen. */
	function place( el, anchor, opts ) {
		opts = opts || {};
		var a = anchor.getBoundingClientRect();
		if ( opts.match ) {
			el.style.width = a.width + 'px';
		}
		var r = el.getBoundingClientRect();
		var gap = 6;
		var rtl = 'rtl' === document.documentElement.dir;
		var x, y;
		if ( 'side' === opts.at ) {
			x = rtl ? a.left - r.width - gap : a.right + gap;
			y = a.top + ( a.height - r.height ) / 2;
		} else {
			x = opts.center ? a.left + ( a.width - r.width ) / 2 : ( opts.end !== rtl ? a.right - r.width : a.left );
			y = opts.above ? a.top - r.height - gap : a.bottom + gap;
			if ( opts.above && y < 4 ) {
				y = a.bottom + gap;
			} else if ( ! opts.above && y + r.height > window.innerHeight - 4 && a.top - r.height - gap > 4 ) {
				y = a.top - r.height - gap;
			}
		}
		el.style.left = Math.max( 8, Math.min( x, document.documentElement.clientWidth - r.width - 8 ) ) + 'px';
		el.style.top = Math.max( 4, Math.min( y, window.innerHeight - r.height - 4 ) ) + 'px';
	}

	/* ---------- Toasts ---------- */

	function toast( type, message, opts ) {
		var w = wrapper();
		if ( ! w || ! message ) {
			return null;
		}
		opts = opts || {};
		type = SVG[ type ] && 'close' !== type ? type : 'info';
		var box = w.querySelector( '.btds-toasts' );
		if ( ! box ) {
			box = document.createElement( 'div' );
			box.className = 'btds-toasts';
			w.appendChild( box );
		}
		if ( box.showPopover ) { // Top layer: stays above dialogs and the WordPress toolbar.
			box.setAttribute( 'popover', 'manual' );
			if ( box.matches( ':popover-open' ) ) {
				box.hidePopover();
			}
			box.showPopover();
		}
		var el = document.createElement( 'div' );
		el.className = 'btds-toast btds-toast--' + type;
		el.setAttribute( 'role', 'error' === type ? 'alert' : 'status' );
		var mark = document.createElement( 'span' );
		mark.className = 'btds-toast__icon';
		mark.appendChild( icon( type, 12 ) );
		var words = document.createElement( 'span' );
		words.className = 'btds-grow';
		words.textContent = message;
		var close = document.createElement( 'button' );
		close.type = 'button';
		close.className = 'btds-toast__close';
		close.setAttribute( 'aria-label', text( 'close' ) );
		close.appendChild( icon( 'close', 14 ) );
		el.append( mark, words, close );
		box.appendChild( el );
		while ( box.children.length > 4 ) {
			box.firstChild.remove();
		}
		var timer;
		function hide() {
			el.remove();
			if ( ! box.children.length && box.hidePopover && box.matches( ':popover-open' ) ) {
				box.hidePopover();
			}
		}
		function start() {
			clearTimeout( timer );
			if ( ! opts.sticky ) {
				timer = setTimeout( hide, 'error' === type ? 9000 : 4500 );
			}
		}
		close.addEventListener( 'click', hide );
		// Reading takes time: the clock stops while the pointer or focus is on the message.
		el.addEventListener( 'mouseenter', function () { clearTimeout( timer ); } );
		el.addEventListener( 'mouseleave', start );
		el.addEventListener( 'focusin', function () { clearTimeout( timer ); } );
		el.addEventListener( 'focusout', start );
		start();
		return hide;
	}

	/* ---------- Dialogs and panels ---------- */

	function openDialog( el, from ) {
		el = 'string' === typeof el ? document.querySelector( el ) : el;
		if ( ! el || el.open ) {
			return;
		}
		el.btdsOpener = from || document.activeElement;
		if ( el.showModal ) {
			el.showModal();
		} else {
			el.setAttribute( 'open', '' );
		}
	}
	function closeDialog( el ) {
		el = 'string' === typeof el ? document.querySelector( el ) : el;
		if ( ! el || ! el.open ) {
			return;
		}
		if ( el.close ) {
			el.close();
		} else {
			el.removeAttribute( 'open' );
		}
		if ( el.btdsOpener && el.btdsOpener.isConnected ) {
			el.btdsOpener.focus();
		}
	}
	on( 'click', '[data-btds-open]', function ( e, el ) {
		e.preventDefault();
		openDialog( el.getAttribute( 'data-btds-open' ), el );
	} );
	on( 'click', '[data-btds-close]', function ( e, el ) {
		closeDialog( el.closest( 'dialog' ) );
	} );
	on( 'click', 'dialog.btds-dialog', function ( e, el ) {
		if ( e.target === el && ! el.hasAttribute( 'data-btds-keep' ) ) { // The area around the dialog. data-btds-keep: a form that must not vanish by accident.
			closeDialog( el );
		}
	} );

	/** Asks before something that can't be undone. Resolves to true or false. */
	function confirmDialog( message, opts ) {
		opts = opts || {};
		var w = wrapper();
		if ( ! w || ! window.HTMLDialogElement ) {
			return Promise.resolve( window.confirm( message ) );
		}
		return new Promise( function ( done ) {
			var d = document.createElement( 'dialog' );
			d.className = 'btds-dialog';
			d.setAttribute( 'role', 'alertdialog' );
			d.setAttribute( 'aria-labelledby', 'btds-confirm-title' );
			d.setAttribute( 'aria-describedby', 'btds-confirm-text' );
			d.innerHTML = '<div class="btds-dialog__head"><h2 class="btds-section-title" id="btds-confirm-title"></h2></div><div class="btds-dialog__body"><p id="btds-confirm-text"></p></div><div class="btds-dialog__foot"><button type="button" class="btds-btn btds-btn--secondary" value="no"></button><button type="button" class="btds-btn" value="yes"></button></div>';
			d.querySelector( 'h2' ).textContent = opts.title || text( 'title' );
			d.querySelector( 'p' ).textContent = message;
			var no = d.querySelector( '[value="no"]' );
			var yes = d.querySelector( '[value="yes"]' );
			no.textContent = opts.cancel || text( 'cancel' );
			yes.textContent = opts.action || text( 'confirm' );
			yes.classList.add( false === opts.danger ? 'btds-btn--primary' : 'btds-btn--danger' );
			var from = document.activeElement;
			var answered = false;
			function answer( ok ) {
				if ( answered ) {
					return;
				}
				answered = true;
				d.remove();
				if ( from && from.isConnected ) {
					from.focus();
				}
				done( ok );
			}
			no.addEventListener( 'click', function () { answer( false ); } );
			yes.addEventListener( 'click', function () { answer( true ); } );
			d.addEventListener( 'close', function () { answer( false ); } );
			w.appendChild( d );
			d.showModal();
			no.focus(); // The safe choice comes first.
		} );
	}

	/* ---------- Dropdowns and popovers ---------- */

	var openMenu = null;
	function closeMenu( focus ) {
		if ( ! openMenu ) {
			return;
		}
		var m = openMenu;
		openMenu = null;
		popover( m.el, false );
		m.button.setAttribute( 'aria-expanded', 'false' );
		if ( focus ) {
			m.button.focus();
		}
	}
	function menuItems( el ) {
		return $$( '[role="menuitem"]:not(:disabled), .btds-check input:not(:disabled)', el );
	}
	function toggleMenu( button ) {
		var el = document.getElementById( button.getAttribute( 'aria-controls' ) );
		if ( ! el ) {
			return;
		}
		if ( openMenu && openMenu.el === el ) {
			closeMenu( true );
			return;
		}
		closeMenu();
		popover( el, true );
		place( el, button, { end: button.hasAttribute( 'data-btds-end' ), match: el.classList.contains( 'btds-multi__list' ) } );
		button.setAttribute( 'aria-expanded', 'true' );
		openMenu = { el: el, button: button };
		var first = 'menu' === el.getAttribute( 'role' ) && menuItems( el )[ 0 ];
		if ( first ) {
			first.focus();
		}
	}
	on( 'click', '[data-btds-menu]', function ( e, el ) {
		e.preventDefault();
		toggleMenu( el );
	} );
	document.addEventListener( 'click', function ( e ) {
		if ( ! openMenu || openMenu.button.contains( e.target ) ) {
			return;
		}
		if ( ! openMenu.el.contains( e.target ) || ( e.target.closest && e.target.closest( '[role="menuitem"]' ) ) ) {
			closeMenu();
		}
	} );
	document.addEventListener( 'keydown', function ( e ) {
		if ( ! openMenu ) {
			return;
		}
		if ( 'Escape' === e.key ) {
			e.preventDefault();
			closeMenu( true );
			return;
		}
		if ( 'Tab' === e.key && 'menu' === openMenu.el.getAttribute( 'role' ) ) {
			closeMenu();
			return;
		}
		var step = { ArrowDown: 1, ArrowUp: -1, Home: 'first', End: 'last' }[ e.key ];
		var list = menuItems( openMenu.el );
		if ( ! step || ! list.length || ( ! openMenu.el.contains( document.activeElement ) && document.activeElement !== openMenu.button ) ) {
			return;
		}
		e.preventDefault();
		var i = list.indexOf( document.activeElement );
		i = 'first' === step ? 0 : ( 'last' === step ? list.length - 1 : ( i + step + list.length ) % list.length );
		list[ i ].focus();
	} );
	window.addEventListener( 'scroll', function ( e ) {
		if ( openMenu && ! openMenu.el.contains( e.target ) ) {
			closeMenu();
		}
	}, true );

	/* ---------- Tooltips ---------- */

	var tip = null;
	var tipFor = null;
	function hideTip() {
		if ( tip && tipFor ) {
			popover( tip, false );
			tipFor.removeAttribute( 'aria-describedby' );
			tipFor = null;
		}
	}
	function showTip( el ) {
		var mini = el.hasAttribute( 'data-btds-tip-mini' );
		if ( el === tipFor || ( mini && ! wrapper().classList.contains( 'is-mini' ) ) ) {
			return;
		}
		hideTip();
		if ( ! tip || ! tip.isConnected ) {
			tip = document.createElement( 'div' );
			tip.className = 'btds-tooltip';
			tip.id = 'btds-tooltip-' + NS;
			tip.setAttribute( 'role', 'tooltip' );
			if ( tip.showPopover ) {
				tip.setAttribute( 'popover', 'manual' );
			}
			wrapper().appendChild( tip );
		}
		tip.textContent = el.getAttribute( 'data-btds-tip' );
		popover( tip, true );
		place( tip, el, mini ? { at: 'side' } : { above: true, center: true } );
		if ( ! mini && ! el.hasAttribute( 'aria-label' ) || el.classList.contains( 'btds-tip' ) ) {
			el.setAttribute( 'aria-describedby', tip.id );
		}
		tipFor = el;
	}
	on( 'mouseover', '[data-btds-tip]', function ( e, el ) { showTip( el ); } );
	document.addEventListener( 'mouseover', function ( e ) {
		if ( tipFor && ! tipFor.contains( e.target ) ) {
			hideTip();
		}
	} );
	on( 'focusin', '[data-btds-tip]', function ( e, el ) {
		if ( el.matches( ':focus-visible' ) ) {
			showTip( el );
		}
	} );
	document.addEventListener( 'focusout', hideTip );
	document.addEventListener( 'keydown', function ( e ) {
		if ( 'Escape' === e.key ) {
			hideTip();
		}
	} );
	window.addEventListener( 'scroll', hideTip, true );

	/* ---------- Sidebar ---------- */

	var laptop = window.matchMedia( '(max-width: 1100px) and (min-width: 783px)' );
	function setMini( mini, save ) {
		var w = wrapper();
		if ( ! w || ! w.querySelector( '.btds-sidebar' ) ) {
			return;
		}
		w.classList.toggle( 'is-mini', mini );
		var b = w.querySelector( '[data-btds-collapse]' );
		if ( b ) {
			b.setAttribute( 'aria-expanded', mini ? 'false' : 'true' );
			b.setAttribute( 'aria-label', text( mini ? 'expand' : 'collapse' ) );
			b.setAttribute( 'data-btds-tip', text( mini ? 'expand' : 'collapse' ) );
		}
		if ( save ) {
			store( 'sidebar', mini ? 'mini' : 'full' );
		}
	}
	function autoMini() {
		var saved = store( 'sidebar' );
		var phone = window.matchMedia( '(max-width: 782px)' ).matches;
		setMini( ! phone && ( laptop.matches || 'mini' === saved ) );
	}
	function setMobileMenu( open ) {
		var w = wrapper();
		var b = w && w.querySelector( '[data-btds-mobile-menu]' );
		if ( ! b || open === w.classList.contains( 'is-menu-open' ) ) {
			return;
		}
		w.classList.toggle( 'is-menu-open', open );
		b.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
		if ( open ) {
			var first = w.querySelector( '.btds-nav a, .btds-nav button' );
			setTimeout( function () { first && first.focus(); }, 30 );
		} else {
			b.focus();
		}
	}
	on( 'click', '[data-btds-collapse]', function () {
		setMini( ! wrapper().classList.contains( 'is-mini' ), true );
		hideTip();
	} );
	on( 'click', '[data-btds-mobile-menu]', function ( e ) {
		e.stopPropagation();
		setMobileMenu( ! wrapper().classList.contains( 'is-menu-open' ) );
	} );
	on( 'click', '.btds-nav__toggle', function ( e, el ) {
		var open = 'true' !== el.getAttribute( 'aria-expanded' );
		el.setAttribute( 'aria-expanded', open ? 'true' : 'false' );
		document.getElementById( el.getAttribute( 'aria-controls' ) ).hidden = ! open;
	} );
	document.addEventListener( 'click', function ( e ) {
		var w = wrapper();
		if ( ! w || ! w.classList.contains( 'is-menu-open' ) || ( e.target.closest && e.target.closest( '[data-btds-mobile-menu]' ) ) ) {
			return;
		}
		if ( ! hit( e.target, '.btds-sidebar' ) || hit( e.target, '.btds-nav a' ) ) {
			setMobileMenu( false );
		}
	} );
	document.addEventListener( 'keydown', function ( e ) {
		var w = wrapper();
		if ( ! w || ! w.classList.contains( 'is-menu-open' ) ) {
			return;
		}
		if ( 'Escape' === e.key ) {
			setMobileMenu( false );
		} else if ( 'Tab' === e.key ) { // Keep focus in the open menu.
			var list = $$( '.btds-sidebar a, .btds-sidebar button', w ).filter( function ( x ) { return x.offsetParent; } );
			var edge = e.shiftKey ? list[ 0 ] : list[ list.length - 1 ];
			if ( document.activeElement === edge ) {
				e.preventDefault();
				( e.shiftKey ? list[ list.length - 1 ] : list[ 0 ] ).focus();
			}
		}
	} );

	/* ---------- Sidebar links to sections of the same screen ---------- */

	/** Marks the link of the section on screen. Sections opt in with the class btds-anchor. */
	function followSections() {
		var w = wrapper();
		var pairs = w ? $$( '.btds-nav a[href^="#"]', w ).map( function ( a ) {
			return { link: a, section: document.getElementById( a.getAttribute( 'href' ).slice( 1 ) ) };
		} ).filter( function ( x ) { return x.section && x.section.classList.contains( 'btds-anchor' ); } ) : [];
		if ( ! pairs.length ) {
			return;
		}
		function follow() {
			var line = window.innerHeight * 0.4;
			var end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
			var passed = pairs.filter( function ( x ) { return x.section.getBoundingClientRect().top <= line; } );
			var current = end && window.scrollY > 0 ? pairs[ pairs.length - 1 ] : passed.pop() || pairs[ 0 ];
			pairs.forEach( function ( x ) {
				x.link.classList.toggle( 'is-current', x === current );
				if ( x === current ) {
					x.link.setAttribute( 'aria-current', 'true' );
				} else {
					x.link.removeAttribute( 'aria-current' );
				}
			} );
		}
		window.addEventListener( 'scroll', follow, { passive: true } );
		follow();
	}

	/* ---------- Tabs that switch content on the same screen ---------- */

	function selectTab( tab, focus ) {
		$$( '[role="tab"]', tab.closest( '[role="tablist"]' ) ).forEach( function ( t ) {
			var active = t === tab;
			t.setAttribute( 'aria-selected', active ? 'true' : 'false' );
			t.tabIndex = active ? 0 : -1;
			var panel = document.getElementById( t.getAttribute( 'aria-controls' ) );
			if ( panel ) {
				panel.hidden = ! active;
			}
		} );
		if ( focus ) {
			tab.focus();
		}
	}
	on( 'click', '[role="tab"]', function ( e, el ) { selectTab( el ); } );
	on( 'keydown', '[role="tab"]', function ( e, el ) {
		var list = $$( '[role="tab"]:not(:disabled)', el.closest( '[role="tablist"]' ) );
		var i = list.indexOf( el );
		var to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: list.length - 1 }[ e.key ];
		if ( undefined !== to ) {
			e.preventDefault();
			selectTab( list[ ( to + list.length ) % list.length ], true );
		}
	} );

	/* ---------- Form controls ---------- */

	function fillRange( el ) {
		var min = +el.min || 0;
		var max = '' === el.max ? 100 : +el.max;
		el.style.setProperty( '--btds-fill', ( el.value - min ) / ( max - min ) * 100 + '%' );
		var out = el.parentNode.querySelector( 'output' );
		if ( out ) {
			out.textContent = el.value + ( out.getAttribute( 'data-unit' ) || '' );
		}
	}
	function multiLabel( box ) {
		var names = $$( 'input:checked', box ).map( function ( i ) { return i.parentNode.textContent.trim(); } );
		box.querySelector( '[data-btds-multi-label]' ).textContent = names.length > 2 ? text( 'selected' ).replace( '%d', names.length ) : names.join( ', ' ) || box.getAttribute( 'data-placeholder' ) || text( 'none' );
	}
	function typeSample( box ) {
		var s = box.querySelector( '.btds-type__sample' );
		$$( '[data-btds-type]', box ).forEach( function ( f ) {
			var key = f.getAttribute( 'data-btds-type' );
			s.style[ key ] = f.value + ( 'fontSize' === key ? 'px' : ( 'letterSpacing' === key ? 'em' : '' ) );
		} );
	}
	function showImage( box, url, id ) {
		var frame = box.querySelector( '.btds-image__frame' );
		var value = box.querySelector( '[data-btds-image-value]' );
		if ( ! frame.btdsEmpty ) {
			frame.btdsEmpty = frame.querySelector( 'svg' );
		}
		frame.textContent = '';
		if ( url ) {
			var img = document.createElement( 'img' );
			img.src = url;
			img.alt = '';
			frame.appendChild( img );
		} else if ( frame.btdsEmpty ) {
			frame.appendChild( frame.btdsEmpty );
		}
		if ( value ) {
			value.value = id || url || '';
			value.dispatchEvent( new Event( 'input', { bubbles: true } ) );
		}
		box.querySelector( '[data-btds-image-remove]' ).hidden = ! url;
		fire( box, 'btds:image', { url: url, id: id } );
	}
	on( 'input', '.btds-range input', function ( e, el ) { fillRange( el ); } );
	on( 'input', '.btds-color input', function ( e, el ) {
		var box = el.closest( '.btds-color' );
		if ( ! box.querySelector( '[data-btds-hex]' ) ) { // A React field keeps its own two inputs in step.
			return;
		}
		var other = box.querySelector( 'color' === el.type ? '[data-btds-hex]' : '[type="color"]' );
		if ( 'color' === el.type ) {
			other.value = el.value.toUpperCase();
		} else if ( /^#[0-9a-f]{6}$/i.test( el.value ) ) {
			other.value = el.value;
		}
	} );
	on( 'change', '.btds-multi input', function ( e, el ) { multiLabel( el.closest( '.btds-multi' ) ); } );
	on( 'input', '.btds-type', function ( e, el ) { typeSample( el ); } );
	on( 'click', '[data-btds-reveal]', function ( e, el ) {
		var input = el.parentNode.querySelector( 'input' );
		var show = 'password' === input.type;
		input.type = show ? 'text' : 'password';
		el.textContent = text( show ? 'hide' : 'show' );
		el.setAttribute( 'aria-pressed', show ? 'true' : 'false' );
	} );
	on( 'change', '.btds-drop input', function ( e, el ) {
		var name = el.closest( '.btds-drop' ).querySelector( '.btds-drop__name' );
		if ( ! name.hasAttribute( 'data-empty' ) ) {
			name.setAttribute( 'data-empty', name.textContent );
		}
		name.textContent = el.files.length ? Array.prototype.map.call( el.files, function ( f ) { return f.name; } ).join( ', ' ) : name.getAttribute( 'data-empty' );
	} );
	[ 'dragenter', 'dragleave', 'drop' ].forEach( function ( type ) {
		on( type, '.btds-drop', function ( e, el ) { el.classList.toggle( 'is-over', 'dragenter' === type ); } );
	} );
	on( 'click', '[data-btds-image-choose]', function ( e, el ) {
		var box = el.closest( '.btds-image' );
		if ( window.wp && window.wp.media ) { // The WordPress media library.
			var frame = window.wp.media( { title: el.textContent, multiple: false, library: { type: 'image' } } );
			frame.on( 'select', function () {
				var file = frame.state().get( 'selection' ).first().toJSON();
				showImage( box, file.url, file.id );
			} );
			frame.open();
			return;
		}
		var input = document.createElement( 'input' );
		input.type = 'file';
		input.accept = 'image/*';
		input.addEventListener( 'change', function () {
			if ( input.files[ 0 ] ) {
				showImage( box, URL.createObjectURL( input.files[ 0 ] ) );
			}
		} );
		input.click();
	} );
	on( 'click', '[data-btds-image-remove]', function ( e, el ) { showImage( el.closest( '.btds-image' ), '' ); } );
	on( 'click', '[data-btds-copy]', function ( e, el ) {
		var from = el.getAttribute( 'data-btds-copy' );
		var source = from ? document.querySelector( from ) : el.parentNode.querySelector( 'input' );
		var value = undefined !== source.value ? source.value : source.textContent;
		var done = function () {
			var old = el.textContent;
			el.textContent = text( 'copied' );
			setTimeout( function () { el.textContent = old; }, 1500 );
		};
		var legacy = function () {
			var t = document.createElement( 'textarea' );
			t.value = value;
			el.parentNode.appendChild( t );
			t.select();
			document.execCommand( 'copy' );
			t.remove();
			done();
		};
		if ( navigator.clipboard && window.isSecureContext ) {
			navigator.clipboard.writeText( value ).then( done, legacy );
		} else {
			legacy();
		}
	} );
	/** Shows the browser's own validation message under the field, in the design of the system. */
	document.addEventListener( 'invalid', function ( e ) {
		var field = hit( e.target, '.btds-field' );
		var box = field && field.querySelector( '.btds-message--error span' );
		if ( ! box ) {
			return;
		}
		e.preventDefault();
		var first = ! e.target.form || e.target.form.querySelector( ':invalid' ) === e.target;
		box.textContent = e.target.getAttribute( 'data-btds-invalid' ) || e.target.validationMessage;
		field.classList.remove( 'is-success' );
		field.classList.add( 'is-error' );
		e.target.setAttribute( 'aria-invalid', 'true' );
		if ( first ) {
			e.target.focus();
		}
	}, true );
	on( 'input', '.btds-field.is-error .btds-input', function ( e, el ) {
		if ( el.checkValidity && el.validity.valid ) {
			el.closest( '.btds-field' ).classList.remove( 'is-error' );
			el.removeAttribute( 'aria-invalid' );
		}
	} );

	/* ---------- Unsaved changes ---------- */

	function snapshot( form ) {
		return Array.prototype.map.call( form.elements, function ( f ) {
			return ! f.name || /^_/.test( f.name ) ? '' : f.name + '=' + ( /^(checkbox|radio)$/.test( f.type ) ? f.checked : ( 'file' === f.type ? f.files.length : f.value ) );
		} ).join( '&' );
	}
	function forms() {
		return $$( SCOPE + ' form[data-btds-guard]' );
	}
	function trackForms() {
		forms().forEach( function ( f ) {
			if ( undefined === f.btdsClean ) {
				f.btdsClean = snapshot( f );
			}
		} );
	}
	function checkDirty( form ) {
		var dirty = undefined !== form.btdsClean && snapshot( form ) !== form.btdsClean;
		if ( dirty !== form.classList.contains( 'is-dirty' ) ) {
			form.classList.toggle( 'is-dirty', dirty );
			fire( form, 'btds:dirty', { dirty: dirty } );
		}
	}
	function markClean( form ) {
		form.btdsClean = snapshot( form );
		checkDirty( form );
	}
	function isDirty() {
		return forms().some( function ( f ) { return f.classList.contains( 'is-dirty' ); } );
	}
	[ 'input', 'change' ].forEach( function ( type ) {
		on( type, 'form[data-btds-guard]', function ( e, form ) { checkDirty( form ); } );
	} );
	on( 'reset', 'form[data-btds-guard]', function ( e, form ) {
		setTimeout( function () {
			refresh();
			checkDirty( form );
		} );
	} );
	window.addEventListener( 'beforeunload', function ( e ) {
		if ( isDirty() && ! forms().some( function ( f ) { return f.btdsSending; } ) ) {
			e.preventDefault();
			e.returnValue = '';
		}
	} );
	on( 'submit', 'form[data-btds-guard]', function ( e, form ) {
		form.btdsSending = true;
		setTimeout( function () { form.btdsSending = false; }, 4000 );
	} );
	/** Runs fn at once, or after the person agrees to lose their changes. */
	function leave( fn ) {
		if ( ! isDirty() ) {
			fn();
			return;
		}
		confirmDialog( text( 'leaveText' ), { title: text( 'leave' ), action: text( 'leaveButton' ) } ).then( function ( ok ) {
			if ( ok ) {
				forms().forEach( function ( f ) {
					f.btdsClean = undefined;
					f.classList.remove( 'is-dirty' );
				} );
				fn();
			}
		} );
	}

	/**
	 * Saving one form can reload a screen that holds another half-edited form. Call before the
	 * reload; the function it returns puts those edits back afterwards.
	 */
	function keepEdits( except ) {
		function names( f ) {
			return Array.prototype.map.call( f.elements, function ( x ) { return x.name; } ).join( '|' );
		}
		function fields( f ) {
			return Array.prototype.filter.call( f.elements, function ( x ) { return x.name && 'hidden' !== x.type && 'file' !== x.type; } );
		}
		var kept = forms().filter( function ( f ) { return f !== except && f.classList.contains( 'is-dirty' ); } ).map( function ( f ) {
			return { form: f, names: names( f ), values: fields( f ).map( function ( x ) { return /^(checkbox|radio)$/.test( x.type ) ? x.checked : x.value; } ) };
		} );
		return function () {
			trackForms();
			kept.forEach( function ( k ) {
				if ( k.form.isConnected ) {
					return;
				}
				var f = forms().filter( function ( x ) { return names( x ) === k.names; } )[ 0 ];
				if ( f ) {
					fields( f ).forEach( function ( x, i ) { x[ /^(checkbox|radio)$/.test( x.type ) ? 'checked' : 'value' ] = k.values[ i ]; } );
					checkDirty( f );
				}
			} );
		};
	}

	/* ---------- Tables ---------- */

	function cellValue( row, i ) {
		var c = row.cells[ i ];
		var v = c ? ( c.getAttribute( 'data-sort' ) || c.textContent.trim() ) : '';
		return '' !== v && ! isNaN( v ) ? +v : v.toLowerCase();
	}
	function drawTable( box ) {
		var body = box.querySelector( 'tbody' );
		var rows = $$( 'tr', body );
		var search = box.querySelector( '[data-btds-table-search]' );
		var q = search ? search.value.trim().toLowerCase() : '';
		var filters = $$( '[data-btds-table-filter]', box );
		var match = rows.filter( function ( r ) {
			return ( ! q || r.textContent.toLowerCase().indexOf( q ) > -1 ) && filters.every( function ( f ) {
				return ! f.value || r.getAttribute( 'data-' + f.getAttribute( 'data-btds-table-filter' ) ) === f.value;
			} );
		} );
		var size = +box.getAttribute( 'data-btds-table' ) || match.length || 1;
		var pages = Math.max( 1, Math.ceil( match.length / size ) );
		box.btdsPage = Math.min( box.btdsPage || 1, pages );
		var from = ( box.btdsPage - 1 ) * size;
		rows.forEach( function ( r ) { r.hidden = true; } );
		match.slice( from, from + size ).forEach( function ( r ) { r.hidden = false; } );
		var empty = box.querySelector( '[data-btds-table-empty]' );
		if ( empty ) {
			empty.hidden = match.length > 0;
		}
		var count = box.querySelector( '[data-btds-table-count]' );
		if ( count ) {
			count.textContent = match.length ? ( from + 1 ) + '–' + Math.min( from + size, match.length ) + ' / ' + match.length : '0';
		}
		var pager = box.querySelector( '[data-btds-table-pager]' );
		if ( pager ) {
			pager.textContent = '';
			for ( var p = 1; p <= pages && pages > 1; p++ ) {
				var b = document.createElement( 'button' );
				b.type = 'button';
				b.className = 'btds-btn btds-btn--small btds-btn--ghost' + ( p === box.btdsPage ? ' is-active' : '' );
				b.textContent = p;
				b.setAttribute( 'aria-label', text( 'page' ).replace( '%d', p ) );
				if ( p === box.btdsPage ) {
					b.setAttribute( 'aria-current', 'page' );
				}
				b.setAttribute( 'data-btds-page', p );
				pager.appendChild( b );
			}
		}
		drawBulk( box );
	}
	function drawBulk( box ) {
		var boxes = $$( 'tbody [data-btds-select]', box );
		var on = boxes.filter( function ( b ) { return b.checked; } );
		var shown = boxes.filter( function ( b ) { return ! b.closest( 'tr' ).hidden; } );
		boxes.forEach( function ( b ) { b.closest( 'tr' ).classList.toggle( 'is-selected', b.checked ); } );
		var head = box.querySelector( '[data-btds-select-all]' );
		if ( head ) {
			var n = shown.filter( function ( b ) { return b.checked; } ).length;
			head.checked = n > 0 && n === shown.length;
			head.indeterminate = n > 0 && n < shown.length;
		}
		var bar = box.querySelector( '.btds-bulkbar' );
		if ( bar ) {
			bar.hidden = ! on.length;
			bar.querySelector( '[data-btds-bulk-count]' ).textContent = text( 'selected' ).replace( '%d', on.length );
		}
	}
	on( 'click', '.btds-table__sort', function ( e, el ) {
		var th = el.closest( 'th' );
		var box = el.closest( '[data-btds-table]' );
		var up = 'ascending' !== th.getAttribute( 'aria-sort' );
		var i = th.cellIndex;
		var body = box.querySelector( 'tbody' );
		$$( 'th[aria-sort]', box ).forEach( function ( h ) { h.setAttribute( 'aria-sort', 'none' ); } );
		th.setAttribute( 'aria-sort', up ? 'ascending' : 'descending' );
		$$( 'tr', body ).sort( function ( a, b ) {
			var x = cellValue( a, i );
			var y = cellValue( b, i );
			return ( x < y ? -1 : ( x > y ? 1 : 0 ) ) * ( up ? 1 : -1 );
		} ).forEach( function ( r ) { body.appendChild( r ); } );
		drawTable( box );
	} );
	[ 'input', 'change' ].forEach( function ( type ) {
		on( type, '[data-btds-table-search], [data-btds-table-filter]', function ( e, el ) {
			var box = el.closest( '[data-btds-table]' );
			box.btdsPage = 1;
			drawTable( box );
		} );
	} );
	on( 'click', '[data-btds-page]', function ( e, el ) {
		var box = el.closest( '[data-btds-table]' );
		box.btdsPage = +el.getAttribute( 'data-btds-page' );
		drawTable( box );
		var now = box.querySelector( '[data-btds-page][aria-current]' );
		if ( now ) {
			now.focus();
		}
	} );
	on( 'change', '[data-btds-select-all], [data-btds-select]', function ( e, el ) {
		var box = el.closest( '[data-btds-table]' );
		if ( el.hasAttribute( 'data-btds-select-all' ) ) {
			$$( 'tbody tr:not([hidden]) [data-btds-select]', box ).forEach( function ( b ) { b.checked = el.checked; } );
		}
		drawBulk( box );
	} );
	on( 'click', '[data-btds-bulk]', function ( e, el ) {
		var box = el.closest( '[data-btds-table]' );
		fire( box, 'btds:bulk', { action: el.getAttribute( 'data-btds-bulk' ), values: $$( 'tbody [data-btds-select]:checked', box ).map( function ( b ) { return b.value; } ) } );
	} );

	/* ---------- Searchable lists: chips, text and a select that narrow down a set of items ---------- */

	function drawFilter( scope ) {
		var chip = scope.querySelector( '[data-btds-chip][aria-pressed="true"]' );
		var kind = chip ? chip.getAttribute( 'data-btds-chip' ) : '';
		var field = chip && chip.getAttribute( 'data-btds-chip-field' ) || 'kind';
		var search = scope.querySelector( '[data-btds-filter-text]' );
		var q = search ? search.value.trim().toLowerCase() : '';
		var pick = scope.querySelector( '[data-btds-filter-select]' );
		var shown = 0;
		$$( '[data-btds-item]', scope ).forEach( function ( item ) {
			var ok = ( ! kind || item.getAttribute( 'data-' + field ) === kind ) &&
				( ! q || ( item.getAttribute( 'data-search' ) || item.textContent.toLowerCase() ).indexOf( q ) > -1 ) &&
				( ! pick || ! pick.value || item.getAttribute( 'data-' + pick.getAttribute( 'data-btds-filter-select' ) ) === pick.value );
			item.hidden = ! ok;
			shown += ok ? 1 : 0;
		} );
		var empty = scope.querySelector( '[data-btds-filter-empty]' );
		if ( empty ) {
			empty.hidden = shown > 0;
		}
	}
	on( 'click', '[data-btds-chip]', function ( e, el ) {
		var scope = el.closest( '[data-btds-filter]' );
		$$( '[data-btds-chip]', scope ).forEach( function ( c ) { c.setAttribute( 'aria-pressed', c === el ? 'true' : 'false' ); } );
		drawFilter( scope );
	} );
	[ 'input', 'change' ].forEach( function ( type ) {
		on( type, '[data-btds-filter-text], [data-btds-filter-select]', function ( e, el ) { drawFilter( el.closest( '[data-btds-filter]' ) ); } );
	} );

	/* ---------- Messages that can be dismissed ---------- */

	on( 'click', '[data-btds-dismiss]', function ( e, el ) {
		var box = el.closest( el.getAttribute( 'data-btds-dismiss' ) || '.btds-alert' );
		// The plugin can listen for btds:dismiss to remember the choice, or call preventDefault() to keep the message.
		if ( fire( box, 'btds:dismiss', { id: box.id } ) ) {
			box.remove();
		}
	} );

	/* ---------- Start ---------- */

	/** A table wider than its box scrolls sideways. Let keyboard users reach it, and only then. */
	function scrollAreas() {
		$$( SCOPE + ' .btds-table-wrap' ).forEach( function ( box ) {
			if ( box.scrollWidth <= box.clientWidth + 1 ) {
				[ 'tabindex', 'role', 'aria-label' ].forEach( function ( a ) { box.removeAttribute( a ); } );
				return;
			}
			var table = box.querySelector( 'table' );
			var card = box.closest( '.btds-card' );
			var title = card && card.querySelector( '.btds-card-title' );
			box.tabIndex = 0;
			box.setAttribute( 'role', 'region' );
			box.setAttribute( 'aria-label', ( table && table.getAttribute( 'aria-label' ) ) || ( title && title.textContent.trim() ) || text( 'table' ) );
		} );
	}

	var knownSidebar = null;

	/** Call after adding markup by hand. AJAX screens call it for you (brigade:done). */
	function refresh() {
		var w = wrapper();
		if ( ! w ) {
			return;
		}
		var sidebar = w.querySelector( '.btds-sidebar' );
		if ( sidebar && sidebar !== knownSidebar ) { // First run, or drawn later by React.
			knownSidebar = sidebar;
			autoMini();
		}
		$$( '.btds-range input', w ).forEach( fillRange );
		$$( '.btds-multi', w ).forEach( multiLabel );
		$$( '.btds-type', w ).forEach( typeSample );
		$$( '[data-btds-table]', w ).forEach( drawTable );
		$$( '[data-btds-indeterminate]', w ).forEach( function ( i ) { i.indeterminate = true; } );
		trackForms();
		scrollAreas();
		$$( '.btds-tabs .is-active', w ).forEach( function ( t ) { // On phones the active tab can sit off to the side.
			t.parentNode.scrollLeft = t.offsetLeft - ( t.parentNode.clientWidth - t.offsetWidth ) / 2;
		} );
	}
	function start() {
		refresh();
		followSections();
		laptop.addEventListener( 'change', autoMini );
		window.addEventListener( 'resize', function () {
			if ( window.innerWidth > 782 && wrapper() ) {
				wrapper().classList.remove( 'is-menu-open' );
			} else {
				autoMini();
			}
			closeMenu();
			scrollAreas();
		} );
	}
	document.addEventListener( 'brigade:done', refresh );

	all[ NS ] = {
		version: '1.2.0',
		toast: toast,
		confirm: confirmDialog,
		open: openDialog,
		close: closeDialog,
		isDirty: isDirty,
		markClean: markClean,
		leave: leave,
		keepEdits: keepEdits,
		refresh: refresh,
		setTheme: function ( theme ) { wrapper().setAttribute( 'data-btds-theme', theme ); }
	};
	if ( 'loading' === document.readyState ) {
		document.addEventListener( 'DOMContentLoaded', start );
	} else {
		start();
	}
}() );
