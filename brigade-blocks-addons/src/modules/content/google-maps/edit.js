import { __ } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';
import {
	useBlockProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	RangeControl,
	ToggleControl,
} from '@wordpress/components';
import { Icon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import { embedUrl } from './url';

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const {
		address,
		zoom,
		mapType,
		height,
		heightMobile,
		grayscale,
		rounded,
		clickToLoad,
		title,
		showCard,
		cardTitle,
		cardText,
		showDirections,
	} = attributes;

	// Only reload the map iframe once typing pauses.
	const [ previewAddress, setPreviewAddress ] = useState( address );
	useEffect( () => {
		const timer = setTimeout( () => setPreviewAddress( address ), 600 );
		return () => clearTimeout( timer );
	}, [ address ] );

	const blockProps = useBlockProps( {
		className: `wpbb-map${ rounded ? ' is-rounded' : '' }${
			grayscale ? ' is-grayscale' : ''
		}`,
		style: { '--wpbb-map-height': `${ height }px` },
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Location', 'brigade-blocks-addons' ) }>
					<TextControl
						label={ __(
							'Address or place',
							'brigade-blocks-addons'
						) }
						help={ __(
							'A street address, place name or "lat,lng" coordinates.',
							'brigade-blocks-addons'
						) }
						value={ address }
						onChange={ ( value ) =>
							setAttributes( { address: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Zoom', 'brigade-blocks-addons' ) }
						value={ zoom }
						min={ 1 }
						max={ 21 }
						onChange={ ( value ) =>
							setAttributes( { zoom: value || 14 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<Segmented
						label={ __( 'Map type', 'brigade-blocks-addons' ) }
						value={ mapType }
						options={ [
							{
								value: 'roadmap',
								label: __( 'Map', 'brigade-blocks-addons' ),
							},
							{
								value: 'satellite',
								label: __(
									'Satellite',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { mapType: value } )
						}
					/>
					<TextControl
						label={ __(
							'Accessible title',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Describes the map to screen-reader users. Defaults to the address.',
							'brigade-blocks-addons'
						) }
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Size & style', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<RangeControl
						label={ __( 'Height (px)', 'brigade-blocks-addons' ) }
						value={ height }
						min={ 160 }
						max={ 900 }
						step={ 10 }
						onChange={ ( value ) =>
							setAttributes( { height: value || 420 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __(
							'Mobile height (px, 0 = same)',
							'brigade-blocks-addons'
						) }
						value={ heightMobile }
						min={ 0 }
						max={ 900 }
						step={ 10 }
						onChange={ ( value ) =>
							setAttributes( { heightMobile: value || 0 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Grayscale map', 'brigade-blocks-addons' ) }
						help={ __(
							'A muted map that lets the coral accents stand out.',
							'brigade-blocks-addons'
						) }
						checked={ grayscale }
						onChange={ ( value ) =>
							setAttributes( { grayscale: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Rounded corners',
							'brigade-blocks-addons'
						) }
						checked={ rounded }
						onChange={ ( value ) =>
							setAttributes( { rounded: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Info card', 'brigade-blocks-addons' ) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __(
							'Show info card',
							'brigade-blocks-addons'
						) }
						checked={ showCard }
						onChange={ ( value ) =>
							setAttributes( { showCard: value } )
						}
						__nextHasNoMarginBottom
					/>
					{ showCard && (
						<ToggleControl
							label={ __(
								'Show "Get directions" link',
								'brigade-blocks-addons'
							) }
							checked={ showDirections }
							onChange={ ( value ) =>
								setAttributes( { showDirections: value } )
							}
							__nextHasNoMarginBottom
						/>
					) }
				</PanelBody>
				<PanelBody
					title={ __(
						'Privacy & performance',
						'brigade-blocks-addons'
					) }
					initialOpen={ false }
				>
					<ToggleControl
						label={ __(
							'Load map on click',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Shows a placeholder and contacts Google only when the visitor asks for the map. Useful for GDPR consent and page speed.',
							'brigade-blocks-addons'
						) }
						checked={ clickToLoad }
						onChange={ ( value ) =>
							setAttributes( { clickToLoad: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-map__frame">
					{ previewAddress ? (
						<>
							<iframe
								title={ title || previewAddress }
								src={ embedUrl(
									previewAddress,
									zoom,
									mapType
								) }
								loading="lazy"
							/>
							{ /* Keeps the block selectable instead of the map eating clicks. */ }
							{ ! isSelected && (
								<div className="wpbb-map__shield" />
							) }
						</>
					) : (
						<div className="wpbb-editor-placeholder">
							<Icon name="map-pin" size={ 32 } />
							{ __(
								'Enter an address in the block settings.',
								'brigade-blocks-addons'
							) }
						</div>
					) }
				</div>
				{ showCard && (
					<div className="wpbb-map__card">
						<span
							className="wpbb-badge is-style-warm"
							style={ { '--wpbb-badge-size': '44px' } }
						>
							<Icon name="map-pin" size={ 20 } />
						</span>
						<div className="wpbb-map__card-body">
							<RichText
								tagName="p"
								className="wpbb-map__card-title"
								value={ cardTitle }
								onChange={ ( value ) =>
									setAttributes( { cardTitle: value } )
								}
								placeholder={ __(
									'Visit us',
									'brigade-blocks-addons'
								) }
								allowedFormats={ [] }
							/>
							<RichText
								tagName="p"
								className="wpbb-map__card-text"
								value={ cardText }
								onChange={ ( value ) =>
									setAttributes( { cardText: value } )
								}
								placeholder={
									address ||
									__(
										'Address, opening hours…',
										'brigade-blocks-addons'
									)
								}
								allowedFormats={ [
									'core/bold',
									'core/italic',
								] }
							/>
							{ showDirections && (
								<span className="wpbb-map__directions">
									{ __(
										'Get directions',
										'brigade-blocks-addons'
									) }
									<Icon name="arrow-up-right" size={ 16 } />
								</span>
							) }
						</div>
					</div>
				) }
				{ !! heightMobile && isSelected && (
					<p className="wpbb-map__note">
						{ __(
							'Mobile height applies on the front end below 600px.',
							'brigade-blocks-addons'
						) }
					</p>
				) }
				{ clickToLoad && isSelected && (
					<p className="wpbb-map__note">
						{ __(
							'Visitors see a placeholder until they click "Show map".',
							'brigade-blocks-addons'
						) }
					</p>
				) }
			</div>
		</>
	);
}
