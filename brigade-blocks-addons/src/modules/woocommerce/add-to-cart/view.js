/**
 * Add to Cart: keep the button's data-quantity in step with the quantity field, so
 * WooCommerce's AJAX add to cart (which reads data-* at click time) sends it.
 */
document.addEventListener( 'input', ( event ) => {
	const input = event.target.closest( '.wpbb-add-to-cart .qty' );
	if ( ! input ) {
		return;
	}
	const button = input
		.closest( '.wpbb-add-to-cart__form' )
		?.querySelector( '.ajax_add_to_cart' );
	if ( button ) {
		button.dataset.quantity = String(
			Math.max( 1, parseInt( input.value, 10 ) || 1 )
		);
	}
} );
