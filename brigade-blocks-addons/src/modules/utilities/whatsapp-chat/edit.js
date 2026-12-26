import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	TextareaControl,
	ToggleControl,
	SelectControl,
	BaseControl,
	Button,
	Notice,
} from '@wordpress/components';
import Segmented from '../../../shared/segmented';
import { SocialIcon } from '../../../shared/social';

export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const digits = a.phone.replace( /\D+/g, '' );
	const valid = digits.length >= 6 && digits.length <= 15;
	const floating = a.mode === 'floating';
	const popup = floating && a.popup;
	const text =
		a.buttonText || __( 'Chat on WhatsApp', 'brigade-blocks-addons' );
	const showText = ! floating || a.showButtonText;

	const blockProps = useBlockProps( {
		className: [
			'wpbb-wa',
			`is-${ a.mode }`,
			floating ? `is-position-${ a.position }` : '',
			showText ? 'has-text' : '',
			'is-editor-preview',
		]
			.filter( Boolean )
			.join( ' ' ),
	} );

	const button = (
		<span className="wpbb-wa__button">
			<span className="wpbb-wa__icon">
				<SocialIcon service="whatsapp" size={ floating ? 28 : 20 } />
			</span>
			{ showText && <span className="wpbb-wa__text">{ text }</span> }
		</span>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'WhatsApp', 'brigade-blocks-addons' ) }>
					<TextControl
						label={ __(
							'WhatsApp number',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Full international number with country code, e.g. +44 7700 900123. Spaces and + are fine.',
							'brigade-blocks-addons'
						) }
						type="tel"
						value={ a.phone }
						onChange={ set( 'phone' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<TextareaControl
						label={ __(
							'Pre-filled message',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Optional. Typed into the chat for the visitor, who can edit it before sending.',
							'brigade-blocks-addons'
						) }
						value={ a.message }
						onChange={ set( 'message' ) }
						__nextHasNoMarginBottom
					/>
					<Segmented
						label={ __( 'Show as', 'brigade-blocks-addons' ) }
						value={ a.mode }
						options={ [
							{
								value: 'floating',
								label: __(
									'Floating',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'inline',
								label: __(
									'In content',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ set( 'mode' ) }
					/>
					{ floating && (
						<Segmented
							label={ __( 'Corner', 'brigade-blocks-addons' ) }
							value={ a.position }
							options={ [
								{
									value: 'right',
									label: __(
										'Bottom right',
										'brigade-blocks-addons'
									),
								},
								{
									value: 'left',
									label: __(
										'Bottom left',
										'brigade-blocks-addons'
									),
								},
							] }
							onChange={ set( 'position' ) }
						/>
					) }
					<TextControl
						label={ __( 'Button text', 'brigade-blocks-addons' ) }
						value={ a.buttonText }
						placeholder={ __(
							'Chat on WhatsApp',
							'brigade-blocks-addons'
						) }
						onChange={ set( 'buttonText' ) }
						help={
							floating && ! a.showButtonText
								? __(
										'Read by screen readers; turn on “Show text” to display it.',
										'brigade-blocks-addons'
								  )
								: undefined
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					{ floating && (
						<ToggleControl
							label={ __( 'Show text', 'brigade-blocks-addons' ) }
							checked={ a.showButtonText }
							onChange={ set( 'showButtonText' ) }
							__nextHasNoMarginBottom
						/>
					) }
					<SelectControl
						label={ __( 'Show on', 'brigade-blocks-addons' ) }
						value={ a.showOn }
						options={ [
							{
								value: 'all',
								label: __(
									'All devices',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'desktop',
								label: __(
									'Tablets and desktops',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'mobile',
								label: __(
									'Phones only',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ set( 'showOn' ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				{ floating && (
					<PanelBody
						title={ __( 'Greeting card', 'brigade-blocks-addons' ) }
						initialOpen={ false }
					>
						<ToggleControl
							label={ __(
								'Show a greeting card first',
								'brigade-blocks-addons'
							) }
							help={ __(
								'The button opens a small card with your name and a greeting; the card’s button starts the chat. Off: the button opens WhatsApp directly.',
								'brigade-blocks-addons'
							) }
							checked={ a.popup }
							onChange={ set( 'popup' ) }
							__nextHasNoMarginBottom
						/>
						{ a.popup && (
							<>
								<TextControl
									label={ __(
										'Name',
										'brigade-blocks-addons'
									) }
									value={ a.agentName }
									placeholder={ __(
										'e.g. Sam from Support',
										'brigade-blocks-addons'
									) }
									onChange={ set( 'agentName' ) }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
								<TextControl
									label={ __(
										'Status line',
										'brigade-blocks-addons'
									) }
									value={ a.agentRole }
									placeholder={ __(
										'Typically replies within an hour',
										'brigade-blocks-addons'
									) }
									onChange={ set( 'agentRole' ) }
									__nextHasNoMarginBottom
									__next40pxDefaultSize
								/>
								<TextareaControl
									label={ __(
										'Greeting',
										'brigade-blocks-addons'
									) }
									value={ a.greeting }
									placeholder={ __(
										'Hi there! How can we help you?',
										'brigade-blocks-addons'
									) }
									onChange={ set( 'greeting' ) }
									__nextHasNoMarginBottom
								/>
								<div className="wpbb-field">
									<BaseControl.VisualLabel>
										{ __(
											'Photo',
											'brigade-blocks-addons'
										) }
									</BaseControl.VisualLabel>
									<div className="wpbb-wa__photo-row">
										<MediaUploadCheck>
											<MediaUpload
												onSelect={ ( media ) =>
													setAttributes( {
														id: media.id,
														url:
															media.sizes
																?.thumbnail
																?.url ||
															media.url,
													} )
												}
												allowedTypes={ [ 'image' ] }
												value={ a.id }
												render={ ( { open } ) => (
													<Button
														variant="secondary"
														size="compact"
														onClick={ open }
													>
														{ a.url
															? __(
																	'Replace',
																	'brigade-blocks-addons'
															  )
															: __(
																	'Choose photo',
																	'brigade-blocks-addons'
															  ) }
													</Button>
												) }
											/>
										</MediaUploadCheck>
										{ !! a.url && (
											<Button
												variant="tertiary"
												size="compact"
												isDestructive
												onClick={ () =>
													setAttributes( {
														id: 0,
														url: '',
													} )
												}
											>
												{ __(
													'Remove',
													'brigade-blocks-addons'
												) }
											</Button>
										) }
									</div>
								</div>
							</>
						) }
					</PanelBody>
				) }
			</InspectorControls>
			<div { ...blockProps }>
				{ ! valid && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'Add your WhatsApp number in the block settings — the button is not shown on the site until then.',
							'brigade-blocks-addons'
						) }
					</Notice>
				) }
				{ floating && (
					<p className="wpbb-wa__editor-note">
						{ a.position === 'left'
							? __(
									'On the site this floats in the bottom-left corner of every page that has this block.',
									'brigade-blocks-addons'
							  )
							: __(
									'On the site this floats in the bottom-right corner of every page that has this block.',
									'brigade-blocks-addons'
							  ) }
					</p>
				) }
				{ popup ? (
					<div className="wpbb-wa__details">
						<div className="wpbb-wa__card">
							<div className="wpbb-wa__head">
								{ a.url ? (
									<img
										className="wpbb-wa__avatar"
										src={ a.url }
										alt=""
									/>
								) : (
									<span className="wpbb-wa__avatar is-icon">
										<SocialIcon
											service="whatsapp"
											size={ 22 }
										/>
									</span>
								) }
								<div className="wpbb-wa__who">
									{ !! a.agentName && (
										<p className="wpbb-wa__name">
											{ a.agentName }
										</p>
									) }
									<p className="wpbb-wa__role">
										{ a.agentRole ||
											__(
												'Typically replies within an hour',
												'brigade-blocks-addons'
											) }
									</p>
								</div>
							</div>
							<p className="wpbb-wa__greeting">
								{ a.greeting ||
									__(
										'Hi there! How can we help you?',
										'brigade-blocks-addons'
									) }
							</p>
							<span className="wpbb-wa__start">
								<SocialIcon service="whatsapp" size={ 18 } />
								<span>
									{ __(
										'Start chat',
										'brigade-blocks-addons'
									) }
								</span>
							</span>
						</div>
						{ button }
					</div>
				) : (
					button
				) }
			</div>
		</>
	);
}
