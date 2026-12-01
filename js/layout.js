$( function () {
	'use strict';

	var modal = document.getElementById( 'login-modal' );
	if ( modal ) {
		modal.addEventListener( 'shown.bs.modal', function () {
			var first = modal.querySelector( '#liberty-oidc-login, #liberty-login-username' );
			if ( first ) {
				first.focus();
			}
		} );
	}

	// Bootstrap 5 manages the parent dropdown's visibility. Only custom
	// Liberty nested menus need manual handling. They deliberately do not use
	// the dropdown-menu class, so Bootstrap's delegated keyboard handler
	// controls the outer dropdown (including Escape).
	var toggles = document.querySelectorAll( '.dropdown-toggle-sub' );
	function closeSubmenu( toggle ) {
		var menu = toggle.nextElementSibling;
		if ( menu && menu.classList.contains( 'dropdown-submenu' ) ) {
			menu.classList.remove( 'show' );
			toggle.setAttribute( 'aria-expanded', 'false' );
		}
	}
	toggles.forEach( function ( toggle ) {
		var menu = toggle.nextElementSibling;
		if ( !menu || !menu.classList.contains( 'dropdown-submenu' ) ) {
			return;
		}
		toggle.setAttribute( 'aria-expanded', 'false' );
		toggle.addEventListener( 'click', function ( event ) {
			event.preventDefault();
			event.stopPropagation();
			var wasOpen = menu.classList.contains( 'show' );
			toggles.forEach( closeSubmenu );
			if ( !wasOpen ) {
				menu.classList.add( 'show' );
				toggle.setAttribute( 'aria-expanded', 'true' );
			}
		} );
	} );
	document.querySelectorAll( '[data-bs-toggle="dropdown"]' ).forEach( function ( toggle ) {
		toggle.addEventListener( 'hidden.bs.dropdown', function () {
			toggles.forEach( closeSubmenu );
		} );
	} );

	// Measure the actual navbar height rather than assuming a fixed number
	// of rows on mobile or after user font/width changes.
	var nav = document.querySelector( '.nav-wrapper' );
	if ( nav ) {
		var updateHeight = function () {
			document.documentElement.style.setProperty(
				'--liberty-nav-height', nav.getBoundingClientRect().height + 'px'
			);
		};
		updateHeight();
		if ( typeof ResizeObserver === 'function' ) {
			new ResizeObserver( updateHeight ).observe( nav );
		} else {
			window.addEventListener( 'resize', updateHeight );
		}
	}
} );
