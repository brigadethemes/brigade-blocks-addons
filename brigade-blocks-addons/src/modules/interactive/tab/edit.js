import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import { IconPicker } from '../../../shared/icons';
import { legacyTemplate } from '../../../shared/compat';

export const TEMPLATE = [
	[
		'core/paragraph',
		{ placeholder: __( 'Tab content…', 'brigade-blocks-addons' ) },
	],
];

export default function Edit( { attributes, setAttributes } ) {
	const { title, icon } = attributes;
	const blockProps = useBlockProps( { className: 'wpbb-tabs__panel' } );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		...legacyTemplate( TEMPLATE ),
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Tab', 'brigade-blocks-addons' ) }>
					<TextControl
						label={ __( 'Title', 'brigade-blocks-addons' ) }
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<IconPicker
						value={ icon }
						allowNone
						onChange={ ( value ) =>
							setAttributes( { icon: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}
