( function () {
	'use strict';

	function tablewrap() {
		var content = document.getElementById( 'mw-content-text' );
		if ( !content || !content.clientWidth ) {
			return;
		}
		var tables = content.querySelectorAll( 'table' );
		tables.forEach( function ( table ) {
			// Hidden/collapsed tables report zero dimensions. Do not move them.
			if ( !table.getClientRects().length || !table.clientWidth ) {
				return;
			}
			var parent = table.parentElement;
			if ( !parent ) {
				return;
			}
			var wrapped = parent.classList.contains( 'liberty-table-wrapper' );
			var width = wrapped ? parent.clientWidth : Math.min( parent.clientWidth || content.clientWidth, content.clientWidth );
			if ( !width ) {
				return;
			}
			if ( table.clientWidth > width && !wrapped ) {
				var wrapper = document.createElement( 'div' );
				wrapper.className = 'liberty-table-wrapper';
				parent.insertBefore( wrapper, table );
				wrapper.appendChild( table );
			} else if ( wrapped && table.clientWidth <= width && parent.childElementCount === 1 ) {
				parent.parentNode.insertBefore( table, parent );
				parent.remove();
			}
		} );
	}

	window.addEventListener( 'resize', tablewrap );
	window.addEventListener( 'load', tablewrap );
	if ( document.readyState === 'complete' ) {
		tablewrap();
	}
}() );
