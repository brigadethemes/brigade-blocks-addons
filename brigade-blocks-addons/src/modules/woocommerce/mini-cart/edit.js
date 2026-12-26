import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
} from '@wordpress/components';
import { Icon } from '../../../shared/icons';

/**
 * Static preview: the editor has no visitor cart, so it shows a sample count.
 *
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( {
		className: 'wpbb-minicart',
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Mini Cart', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'On click', 'brigade-blocks-addons' ) }
						value={ a.behavior }
						options={ [
							{
								label: __(
									'Open cart drawer',
									'brigade-blocks-addons'
								),
								value: 'drawer',
							},
							{
								label: __(
									'Go to the cart page',
									'brigade-blocks-addons'
								),
								value: 'link',
							},
						] }
						onChange={ set( 'behavior' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.behavior === 'drawer' && (
						<>
							<ToggleControl
								label={ __(
									'Open the drawer when a product is added',
									'brigade-blocks-addons'
								) }
								checked={ a.openOnAdd }
								onChange={ set( 'openOnAdd' ) }
								__nextHasNoMarginBottom
							/>
							<TextControl
								label={ __(
									'Drawer title',
									'brigade-blocks-addons'
								) }
								placeholder={ __(
									'Your cart',
									'brigade-blocks-addons'
								) }
								value={ a.drawerTitle }
								onChange={ set( 'drawerTitle' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
					<ToggleControl
						label={ __( 'Item count', 'brigade-blocks-addons' ) }
						checked={ a.showCount }
						onChange={ set( 'showCount' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showCount && (
						<ToggleControl
							label={ __(
								'Hide the count when the cart is empty',
								'brigade-blocks-addons'
							) }
							checked={ a.hideEmptyCount }
							onChange={ set( 'hideEmptyCount' ) }
							__nextHasNoMarginBottom
						/>
					) }
					<ToggleControl
						label={ __( 'Cart total', 'brigade-blocks-addons' ) }
						checked={ a.showTotal }
						onChange={ set( 'showTotal' ) }
						__nextHasNoMarginBottom
					/>
					<TextControl
						label={ __( 'Label', 'brigade-blocks-addons' ) }
						help={ __(
							'Optional text next to the icon, e.g. “Cart”.',
							'brigade-blocks-addons'
						) }
						value={ a.label }
						onChange={ set( 'label' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<span className="wpbb-minicart__toggle">
					<Icon name="cart" size={ 22 } />
					{ a.showCount && (
						<span className="wpbb-minicart__count">2</span>
					) }
					{ a.label && (
						<span className="wpbb-minicart__label">
							{ a.label }
						</span>
					) }
					{ a.showTotal && (
						<span className="wpbb-minicart__total">
							<span className="amount">$48.00</span>
						</span>
					) }
				</span>
			</div>
		</>
	);
}
