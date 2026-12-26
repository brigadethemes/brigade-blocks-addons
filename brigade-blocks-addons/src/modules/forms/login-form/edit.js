import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	Notice,
	ExternalLink,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';

/**
 * Server-rendered preview of the chosen panel. Visitors switch panels with the
 * links under each form.
 *
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( { className: 'wpbb-account-editor' } );
	const data = window.wpbbForms || {};
	const canRegister = !! data.canRegister;

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Form', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Show first', 'brigade-blocks-addons' ) }
						value={ a.form }
						options={ [
							{
								label: __( 'Log in', 'brigade-blocks-addons' ),
								value: 'login',
							},
							{
								label: __(
									'Register',
									'brigade-blocks-addons'
								),
								value: 'register',
							},
							{
								label: __(
									'Lost password',
									'brigade-blocks-addons'
								),
								value: 'lost-password',
							},
						] }
						onChange={ set( 'form' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ ! canRegister &&
						( a.form === 'register' || a.showRegister ) && (
							<Notice status="warning" isDismissible={ false }>
								{ __(
									'Registration is turned off for this site, so the register form is not shown.',
									'brigade-blocks-addons'
								) }{ ' ' }
								{ data.settingsUrl && (
									<ExternalLink href={ data.settingsUrl }>
										{ __(
											'Settings → General → Membership',
											'brigade-blocks-addons'
										) }
									</ExternalLink>
								) }
							</Notice>
						) }
					<ToggleControl
						label={ __(
							'“Remember me” checkbox',
							'brigade-blocks-addons'
						) }
						checked={ a.showRemember }
						onChange={ set( 'showRemember' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'“Forgot your password?” link',
							'brigade-blocks-addons'
						) }
						checked={ a.showLostPassword }
						onChange={ set( 'showLostPassword' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'“Create an account” link',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Shown when registration is open.',
							'brigade-blocks-addons'
						) }
						checked={ a.showRegister }
						onChange={ set( 'showRegister' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Titles', 'brigade-blocks-addons' ) }
						checked={ a.showTitle }
						onChange={ set( 'showTitle' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Behavior', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __(
							'Submit without reloading the page',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Shows errors in place. If something unexpected happens (for example a two-factor step), the form falls back to the standard WordPress login.',
							'brigade-blocks-addons'
						) }
						checked={ a.ajax }
						onChange={ set( 'ajax' ) }
						__nextHasNoMarginBottom
					/>
					<SelectControl
						label={ __(
							'After logging in, go to',
							'brigade-blocks-addons'
						) }
						value={ a.redirect }
						options={ [
							{
								label: __(
									'The same page',
									'brigade-blocks-addons'
								),
								value: 'current',
							},
							{
								label: __(
									'The home page',
									'brigade-blocks-addons'
								),
								value: 'home',
							},
							{
								label: __(
									'A page on this site…',
									'brigade-blocks-addons'
								),
								value: 'custom',
							},
						] }
						onChange={ set( 'redirect' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.redirect === 'custom' && (
						<TextControl
							label={ __( 'URL', 'brigade-blocks-addons' ) }
							help={ __(
								'Links to other sites are ignored for safety.',
								'brigade-blocks-addons'
							) }
							type="url"
							value={ a.redirectUrl }
							onChange={ set( 'redirectUrl' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<SelectControl
						label={ __(
							'Logged-in visitors see',
							'brigade-blocks-addons'
						) }
						value={ a.loggedIn }
						options={ [
							{
								label: __(
									'“Logged in as …” with a log-out link',
									'brigade-blocks-addons'
								),
								value: 'message',
							},
							{
								label: __( 'Nothing', 'brigade-blocks-addons' ),
								value: 'hide',
							},
						] }
						onChange={ set( 'loggedIn' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Appearance', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ a.cardStyle }
						options={ [
							{
								label: __( 'Card', 'brigade-blocks-addons' ),
								value: 'card',
							},
							{
								label: __( 'Plain', 'brigade-blocks-addons' ),
								value: 'plain',
							},
						] }
						onChange={ set( 'cardStyle' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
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
						onChange={ set( 'fieldStyle' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Full-width button',
							'brigade-blocks-addons'
						) }
						checked={ a.buttonFullWidth }
						onChange={ set( 'buttonFullWidth' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/login-form"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
