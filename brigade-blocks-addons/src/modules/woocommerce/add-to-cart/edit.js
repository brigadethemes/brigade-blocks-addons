import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	ToggleControl,
	TextControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import ProductPicker from '../../../shared/product-picker';

export default function Edit( { attributes: a, setAttributes, context } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( { className: 'wpbb-products-editor' } );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Product', 'brigade-blocks-addons' ) }>
					<ProductPicker
						label={ __( 'Product', 'brigade-blocks-addons' ) }
						value={ a.productId ? [ a.productId ] : [] }
						onChange={ ( ids ) =>
							setAttributes( { productId: ids[ 0 ] || 0 } )
						}
						max={ 1 }
					/>
					<p className="components-base-control__help">
						{ __(
							'Leave empty to use the product being viewed (single product template or query loop).',
							'brigade-blocks-addons'
						) }
					</p>
					<ToggleControl
						label={ __(
							'Quantity field',
							'brigade-blocks-addons'
						) }
						checked={ a.showQuantity }
						onChange={ set( 'showQuantity' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Price', 'brigade-blocks-addons' ) }
						checked={ a.showPrice }
						onChange={ set( 'showPrice' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Full-width button',
							'brigade-blocks-addons'
						) }
						checked={ a.fullWidth }
						onChange={ set( 'fullWidth' ) }
						__nextHasNoMarginBottom
					/>
					<TextControl
						label={ __( 'Button text', 'brigade-blocks-addons' ) }
						help={ __(
							'For simple products. Leave empty for WooCommerce’s text (“Add to cart”).',
							'brigade-blocks-addons'
						) }
						value={ a.buttonText }
						onChange={ set( 'buttonText' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/add-to-cart"
						attributes={ a }
						urlQueryArgs={
							context.postId
								? { post_id: context.postId }
								: undefined
						}
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
