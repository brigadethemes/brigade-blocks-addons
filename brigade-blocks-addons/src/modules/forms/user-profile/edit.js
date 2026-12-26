import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	ToggleControl,
	TextControl,
	RangeControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';

/**
 * Preview rendered for the person editing (the block shows each visitor their own
 * profile).
 *
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( { className: 'wpbb-account-editor' } );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Profile', 'brigade-blocks-addons' ) }>
					<SelectControl
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ a.layout }
						options={ [
							{
								label: __(
									'Horizontal',
									'brigade-blocks-addons'
								),
								value: 'horizontal',
							},
							{
								label: __(
									'Vertical (centered)',
									'brigade-blocks-addons'
								),
								value: 'vertical',
							},
						] }
						onChange={ set( 'layout' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Avatar', 'brigade-blocks-addons' ) }
						checked={ a.showAvatar }
						onChange={ set( 'showAvatar' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showAvatar && (
						<RangeControl
							label={ __(
								'Avatar size',
								'brigade-blocks-addons'
							) }
							value={ a.avatarSize }
							min={ 32 }
							max={ 192 }
							onChange={ ( v ) =>
								setAttributes( { avatarSize: v ?? 72 } )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<TextControl
						label={ __(
							'Greeting above the name',
							'brigade-blocks-addons'
						) }
						placeholder={ __(
							'e.g. Welcome back',
							'brigade-blocks-addons'
						) }
						value={ a.greeting }
						onChange={ set( 'greeting' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Email address', 'brigade-blocks-addons' ) }
						checked={ a.showEmail }
						onChange={ set( 'showEmail' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Bio', 'brigade-blocks-addons' ) }
						checked={ a.showBio }
						onChange={ set( 'showBio' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Links', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __( 'Account link', 'brigade-blocks-addons' ) }
						help={ __(
							'Goes to WooCommerce’s My Account page when WooCommerce is active, otherwise to the WordPress profile screen.',
							'brigade-blocks-addons'
						) }
						checked={ a.showAccountLink }
						onChange={ set( 'showAccountLink' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showAccountLink && (
						<TextControl
							label={ __(
								'Account link text',
								'brigade-blocks-addons'
							) }
							placeholder={ __(
								'My account',
								'brigade-blocks-addons'
							) }
							value={ a.accountLinkText }
							onChange={ set( 'accountLinkText' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<ToggleControl
						label={ __( 'Log-out link', 'brigade-blocks-addons' ) }
						checked={ a.showLogout }
						onChange={ set( 'showLogout' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __(
						'Logged-out visitors',
						'brigade-blocks-addons'
					) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __( 'Show', 'brigade-blocks-addons' ) }
						value={ a.loggedOut }
						options={ [
							{
								label: __(
									'A login link',
									'brigade-blocks-addons'
								),
								value: 'login-link',
							},
							{
								label: __( 'Nothing', 'brigade-blocks-addons' ),
								value: 'hide',
							},
						] }
						onChange={ set( 'loggedOut' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ a.loggedOut === 'login-link' && (
						<>
							<TextControl
								label={ __(
									'Link text',
									'brigade-blocks-addons'
								) }
								placeholder={ __(
									'Log in',
									'brigade-blocks-addons'
								) }
								value={ a.loginText }
								onChange={ set( 'loginText' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<TextControl
								label={ __(
									'Login page URL',
									'brigade-blocks-addons'
								) }
								help={ __(
									'For example a page with a Login Form block. Leave empty for the standard WordPress login.',
									'brigade-blocks-addons'
								) }
								type="url"
								value={ a.loginUrl }
								onChange={ set( 'loginUrl' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
						</>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Disabled>
					<ServerSideRender
						block="wpbb/user-profile"
						attributes={ a }
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}
