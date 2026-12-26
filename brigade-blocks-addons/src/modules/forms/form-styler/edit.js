import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	Notice,
	Disabled,
	Placeholder,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import { blockIcon } from '../../../shared/icons';

/**
 * Pick a form from an active form plugin; the preview is the plugin's own markup.
 *
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const blockProps = useBlockProps( {
		className: 'wpbb-form-styler-editor',
	} );
	const providers = window.wpbbForms?.providers || {};
	const active = Object.entries( providers ).filter(
		( [ , p ] ) => p.active
	);
	const current = providers[ a.provider ];
	const forms = current?.active ? current.forms : [];

	const formPicker = (
		<SelectControl
			label={ __( 'Form', 'brigade-blocks-addons' ) }
			value={ String( a.formId ) }
			options={ [
				{
					label: __( '— Select a form —', 'brigade-blocks-addons' ),
					value: '0',
				},
				...forms.map( ( f ) => ( {
					label: f.title,
					value: String( f.id ),
				} ) ),
			] }
			onChange={ ( v ) => setAttributes( { formId: Number( v ) } ) }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);

	const providerPicker = (
		<SelectControl
			label={ __( 'Form plugin', 'brigade-blocks-addons' ) }
			value={ a.provider }
			options={ Object.entries( providers ).map( ( [ value, p ] ) => ( {
				value,
				label: p.active
					? p.label
					: sprintf(
							/* translators: %s: plugin name */
							__( '%s (not active)', 'brigade-blocks-addons' ),
							p.label
					  ),
			} ) ) }
			onChange={ ( provider ) =>
				setAttributes( { provider, formId: 0 } )
			}
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Form', 'brigade-blocks-addons' ) }>
					{ ! active.length && (
						<Notice status="warning" isDismissible={ false }>
							{ __(
								'Install and activate Contact Form 7 or WPForms to use this block.',
								'brigade-blocks-addons'
							) }
						</Notice>
					) }
					{ providerPicker }
					{ current?.active && formPicker }
				</PanelBody>
				<PanelBody
					title={ __( 'Appearance', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Fields', 'brigade-blocks-addons' ) }
						value={ a.fieldStyle }
						options={ [
							{
								label: __( 'Outline', 'brigade-blocks-addons' ),
								value: 'outline',
							},
							{
								label: __( 'Filled', 'brigade-blocks-addons' ),
								value: 'filled',
							},
							{
								label: __(
									'Underline',
									'brigade-blocks-addons'
								),
								value: 'underline',
							},
						] }
						onChange={ ( fieldStyle ) =>
							setAttributes( { fieldStyle } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Full-width button',
							'brigade-blocks-addons'
						) }
						checked={ a.buttonFullWidth }
						onChange={ ( buttonFullWidth ) =>
							setAttributes( { buttonFullWidth } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ a.formId && current?.active ? (
					<Disabled>
						<ServerSideRender
							block="wpbb/form-styler"
							attributes={ a }
							skipBlockSupportAttributes
						/>
					</Disabled>
				) : (
					<Placeholder
						icon={ blockIcon( 'mail' ).src }
						label={ __( 'Form Styler', 'brigade-blocks-addons' ) }
						instructions={
							active.length
								? __(
										'Choose the form to show.',
										'brigade-blocks-addons'
								  )
								: __(
										'Install and activate Contact Form 7 or WPForms to use this block.',
										'brigade-blocks-addons'
								  )
						}
					>
						{ active.length > 0 && (
							<div className="wpbb-form-styler-editor__pickers">
								{ providerPicker }
								{ current?.active && formPicker }
							</div>
						) }
					</Placeholder>
				) }
			</div>
		</>
	);
}
