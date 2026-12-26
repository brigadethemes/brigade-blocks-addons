import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	RichText,
	InspectorControls,
	BlockControls,
	AlignmentControl,
	HeadingLevelDropdown,
} from '@wordpress/block-editor';
import { PanelBody, TextControl, ToggleControl } from '@wordpress/components';
import Segmented from '../../../shared/segmented';

export default function Edit( { attributes, setAttributes } ) {
	const { content, level, size, eyebrow, description, separator, textAlign } =
		attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-heading is-size-${ size } has-text-align-${ textAlign }`,
	} );
	const Tag = `h${ level }`;

	return (
		<>
			<BlockControls group="block">
				<HeadingLevelDropdown
					value={ level }
					onChange={ ( value ) => setAttributes( { level: value } ) }
				/>
				<AlignmentControl
					value={ textAlign }
					onChange={ ( value ) =>
						setAttributes( { textAlign: value || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Heading', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Size', 'brigade-blocks-addons' ) }
						value={ size }
						options={ [
							{ value: 'md', label: 'M' },
							{ value: 'lg', label: 'L' },
							{ value: 'xl', label: 'XL' },
						] }
						onChange={ ( value ) =>
							setAttributes( { size: value } )
						}
					/>
					<TextControl
						label={ __( 'Eyebrow label', 'brigade-blocks-addons' ) }
						help={ __(
							'Short label shown above the heading, e.g. "Our Services".',
							'brigade-blocks-addons'
						) }
						value={ eyebrow }
						onChange={ ( value ) =>
							setAttributes( { eyebrow: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __(
							'Accent separator',
							'brigade-blocks-addons'
						) }
						checked={ separator }
						onChange={ ( value ) =>
							setAttributes( { separator: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ !! eyebrow && (
					<span className="wpbb-heading__eyebrow">{ eyebrow }</span>
				) }
				<RichText
					tagName={ Tag }
					className="wpbb-heading__title"
					value={ content }
					onChange={ ( value ) =>
						setAttributes( { content: value } )
					}
					placeholder={ __(
						'Write a heading…',
						'brigade-blocks-addons'
					) }
				/>
				{ separator && (
					<span
						className="wpbb-heading__separator"
						aria-hidden="true"
					/>
				) }
				<RichText
					tagName="p"
					className="wpbb-heading__description"
					value={ description }
					onChange={ ( value ) =>
						setAttributes( { description: value } )
					}
					placeholder={ __(
						'Add a supporting sentence (optional)…',
						'brigade-blocks-addons'
					) }
				/>
			</div>
		</>
	);
}
