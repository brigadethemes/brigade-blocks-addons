/**
 * Media helpers shared by image-based blocks.
 */
import { __ } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { store as coreStore } from '@wordpress/core-data';
import { SelectControl } from '@wordpress/components';

// One empty list for every render, so a component is not redrawn while data loads.
const NONE = [];

export const ASPECT_RATIOS = [
	{ label: __( 'Original', 'brigade-blocks-addons' ), value: 'auto' },
	{ label: '1:1', value: '1/1' },
	{ label: '4:3', value: '4/3' },
	{ label: '3:2', value: '3/2' },
	{ label: '16:9', value: '16/9' },
	{ label: '3:4', value: '3/4' },
];

/**
 * Pick the URL for a size slug from a media object, falling back to the full URL.
 *
 * @param {Object} media    Media object from MediaUpload or core-data.
 * @param {string} sizeSlug Size slug.
 * @return {string} URL.
 */
export function mediaUrl( media, sizeSlug ) {
	if ( ! media ) {
		return '';
	}
	const sizes = media.sizes || media.media_details?.sizes || {};
	const size = sizes[ sizeSlug ];
	return size?.url || size?.source_url || media.url || media.source_url || '';
}

/**
 * Attributes to store when a media item is picked.
 *
 * @param {Object} media    Selected media.
 * @param {string} sizeSlug Size slug.
 * @return {Object} { id, url, alt }.
 */
export function mediaAttributes( media, sizeSlug ) {
	return {
		id: media?.id || 0,
		url: mediaUrl( media, sizeSlug ),
		alt: media?.alt || media?.alt_text || '',
	};
}

/**
 * Image size selector bound to the editor's registered image sizes.
 *
 * @param {Object}   props
 * @param {number}   props.id       Attachment ID.
 * @param {string}   props.value    Size slug.
 * @param {Function} props.onChange Receives { sizeSlug, url }.
 */
export function ImageSizeControl( { id, value, onChange } ) {
	const { imageSizes, media } = useSelect(
		( select ) => ( {
			imageSizes:
				select( blockEditorStore ).getSettings().imageSizes || NONE,
			media: id
				? select( coreStore ).getMedia( id, { context: 'view' } )
				: null,
		} ),
		[ id ]
	);
	if ( ! id ) {
		return null;
	}
	return (
		<SelectControl
			label={ __( 'Resolution', 'brigade-blocks-addons' ) }
			value={ value }
			options={ imageSizes.map( ( size ) => ( {
				label: size.name,
				value: size.slug,
			} ) ) }
			onChange={ ( sizeSlug ) =>
				onChange( { sizeSlug, url: mediaUrl( media, sizeSlug ) } )
			}
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);
}
