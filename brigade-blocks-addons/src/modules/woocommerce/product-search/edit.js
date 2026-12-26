import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';

export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( { className: 'wpbb-products-editor' } );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Search', 'brigade-blocks-addons' ) }>
					<TextControl
						label={ __( 'Label', 'brigade-blocks-addons' ) }
						help={ __(
							'Leave empty to hide it; screen readers still get one.',
							'brigade-blocks-addons'
						) }
						value={ a.label }
						onChange={ set( 'label' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={ __( 'Placeholder', 'brigade-blocks-addons' ) }
						placeholder={ __(
							'Search products…',
							'brigade-blocks-addons'
						) }
						value={ a.placeholder }
						onChange={ set( 'placeholder' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Category dropdown',
							'brigade-blocks-addons'
						) }
						checked={ a.showCategories }
						onChange={ set( 'showCategories' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __( 'Button', 'brigade-blocks-addons' ) }
						value={ a.buttonStyle }
						options={ [
							{
								label: __( 'Icon', 'brigade-blocks-addons' ),
								value: 'icon',
							},
							{
								label: __( 'Text', 'brigade-blocks-addons' ),
								value: 'text',
							},
						] }
						onChange={ set( 'buttonStyle' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextControl
						label={
							a.buttonStyle === 'icon'
								? __(
										'Button label (for screen readers)',
										'brigade-blocks-addons'
								  )
								: __( 'Button text', 'brigade-blocks-addons' )
						}
						placeholder={ __( 'Search', 'brigade-blocks-addons' ) }
						value={ a.buttonText }
						onChange={ set( 'buttonText' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<SelectControl
						label={ __( 'Shape', 'brigade-blocks-addons' ) }
						value={ a.shape }
						options={ [
							{
								label: __( 'Rounded', 'brigade-blocks-addons' ),
								value: 'rounded',
							},
							{
								label: __( 'Pill', 'brigade-blocks-addons' ),
								value: 'pill',
							},
							{
								label: __( 'Square', 'brigade-blocks-addons' ),
								value: 'square',
							},
						] }
						onChange={ set( 'shape' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/product-search"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
