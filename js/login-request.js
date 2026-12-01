$( function () {
	'use strict';

	var $modal = $( '#login-modal' );
	var $form = $modal.find( '#modal-loginform' );
	var $oidc = $modal.find( '#liberty-oidc-login' );
	var $alert = $modal.find( '#modal-login-alert' );
	var $submit = $form.find( '[type="submit"]' );
	var pending = false;

	if ( !$form.length ) {
		return;
	}

	function setPending( value ) {
		pending = value;
		$submit.prop( 'disabled', value );
		$oidc.attr( 'aria-busy', value ? 'true' : 'false' );
	}

	function showError( message ) {
		$alert.text( message || mw.msg( 'liberty-login-error' ) ).removeClass( 'alert-hidden' );
		setPending( false );
	}

	function nativeLogin() {
		setPending( false );
		window.location.assign( $form[ 0 ].action );
	}

	// Submit to Special:UserLogin, not action=clientlogin: the native continuation
	// must handle OIDC redirects, nickname selection and any secondary auth steps.
	// SpecialUserLogin::getToken() uses getToken( '', 'login' ), exactly
	// the same token as action=query&meta=tokens&type=login.
	$oidc.on( 'click', function ( e ) {
		if ( e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ) {
			return;
		}
		e.preventDefault();
		if ( pending ) {
			return;
		}
		var action = new URL( this.href, window.location.href );
		if ( action.origin !== window.location.origin ) {
			nativeLogin();
			return;
		}
		setPending( true );
		var api = new mw.Api();
		api.post( {
			action: 'query',
			meta: 'tokens',
			type: 'login'
		} ).then( function ( result ) {
			var token = result.query && result.query.tokens && result.query.tokens.logintoken;
			if ( typeof token !== 'string' || !token ) {
				nativeLogin();
				return;
			}
			var form = document.createElement( 'form' );
			form.method = 'post';
			form.action = action.href;
			form.hidden = true;
			var fields = {
				authAction: 'login',
				wpLoginToken: token,
				kkutuOIDCLogin: '1'
			};
			Object.keys( fields ).forEach( function ( name ) {
				var input = document.createElement( 'input' );
				input.type = 'hidden';
				input.name = name;
				input.value = fields[ name ];
				form.appendChild( input );
			} );
			document.body.appendChild( form );
			form.submit();
		} ).catch( nativeLogin );
	} );

	// Preserve the existing inline password login; use unique modal field IDs.
	$form.on( 'submit', function ( e ) {
		e.preventDefault();
		if ( pending ) {
			return;
		}
		setPending( true );
		$alert.addClass( 'alert-hidden' );
		var api = new mw.Api();
		var credentials = {
			action: 'clientlogin',
			loginreturnurl: window.location.href,
			username: $form.find( '#liberty-login-username' ).val(),
			password: $form.find( '#liberty-login-password' ).val(),
			rememberMe: $form.find( '#liberty-login-remember' ).prop( 'checked' ) ? 1 : 0
		};
		api.post( {
			action: 'query',
			meta: 'tokens',
			type: 'login'
		} ).then( function ( result ) {
			credentials.logintoken = result.query.tokens.logintoken;
			return api.post( credentials );
		} ).then( function ( result ) {
			var login = result.clientlogin;
			if ( !login ) {
				showError();
			} else if ( login.status === 'PASS' ) {
				if ( mw.config.get( 'wgNamespaceNumber' ) === -1 ) {
					window.location.assign( mw.config.get( 'wgArticlePath' ).replace( '$1', '' ) );
				} else {
					window.location.reload();
				}
			} else if ( login.status === 'FAIL' ) {
				showError( login.message );
			} else {
				// The modal cannot implement arbitrary additional authentication steps.
				// Restart using the full, native login page rather than ignoring them.
				nativeLogin();
			}
		} ).catch( function () {
			showError();
		} );
	} );

	// Reset the disabled buttons if the user navigates back from the IdP.
	$( window ).on( 'pageshow', function () {
		setPending( false );
	} );
} );
