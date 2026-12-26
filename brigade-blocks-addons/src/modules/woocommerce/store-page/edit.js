import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, SelectControl, Notice } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as editorStore } from '@wordpress/editor';
import { Icon } from '../../../shared/icons';

const PAGES = {
	cart: __( 'Cart', 'brigade-blocks-addons' ),
	checkout: __( 'Checkout', 'brigade-blocks-addons' ),
	account: __( 'My Account', 'brigade-blocks-addons' ),
};

/**
 * Placeholder preview: the real cart/checkout/account depends on the visitor's
 * session, so it only renders on the site.
 *
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const blockProps = useBlockProps( { className: 'wpbb-store-page-editor' } );
	const postId = useSelect(
		( select ) => select( editorStore )?.getCurrentPostId?.(),
		[]
	);
	const assigned = window.wpbbWoo?.pages?.[ a.page ] || 0;
	const elsewhere = assigned > 0 && postId && Number( postId ) !== assigned;

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Store Page', 'brigade-blocks-addons' ) }
				>
					<SelectControl
						label={ __( 'Show', 'brigade-blocks-addons' ) }
						value={ a.page }
						options={ Object.entries( PAGES ).map(
							( [ value, label ] ) => ( {
								value,
								label,
							} )
						) }
						onChange={ ( page ) => setAttributes( { page } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ elsewhere && (
						<Notice status="warning" isDismissible={ false }>
							{ __(
								'WooCommerce links to a different page for this. To make this page the one it uses, choose it in WooCommerce → Settings → Advanced → Page setup.',
								'brigade-blocks-addons'
							) }
						</Notice>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-store-page-editor__card">
					<Icon
						name={ a.page === 'account' ? 'user' : 'cart' }
						size={ 28 }
					/>
					<strong>
						{ sprintf(
							/* translators: %s: Cart, Checkout or My Account */
							__( 'WooCommerce %s', 'brigade-blocks-addons' ),
							PAGES[ a.page ]
						) }
					</strong>
					<span>
						{ __(
							'Shows here on the live site, for each visitor.',
							'brigade-blocks-addons'
						) }
					</span>
				</div>
			</div>
		</>
	);
}
