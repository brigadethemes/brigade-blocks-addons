import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

export const TEMPLATE = [
	[
		'core/heading',
		{
			level: 2,
			placeholder: __( 'Slide heading', 'brigade-blocks-addons' ),
		},
	],
	[
		'core/paragraph',
		{ placeholder: __( 'Slide text…', 'brigade-blocks-addons' ) },
	],
];

export default function Edit( { attributes, setAttributes } ) {
	const { verticalAlign } = attributes;
	const blockProps = useBlockProps( {
		className: `wpbb-slide is-valign-${ verticalAlign }`,
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		...legacyTemplate( TEMPLATE ),
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Slide', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __(
							'Content position',
							'brigade-blocks-addons'
						) }
						value={ verticalAlign }
						options={ [
							{
								value: 'top',
								label: __( 'Top', 'brigade-blocks-addons' ),
							},
							{
								value: 'center',
								label: __( 'Middle', 'brigade-blocks-addons' ),
							},
							{
								value: 'bottom',
								label: __( 'Bottom', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { verticalAlign: value } )
						}
					/>
					<p className="components-base-control__help">
						{ __(
							'Background image, colour, gradient, overlay and padding are in the Styles tab.',
							'brigade-blocks-addons'
						) }
					</p>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}
