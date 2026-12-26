import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

const ALLOWED_BLOCKS = [
	'core/paragraph',
	'core/list',
	'core/quote',
	'core/heading',
	'core/image',
];
export const TEMPLATE = [
	[
		'core/paragraph',
		{
			placeholder: __( 'Start writing…', 'brigade-blocks-addons' ),
		},
	],
];

export default function Edit( { attributes, setAttributes } ) {
	const { columns, size, dropCap } = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-text-editor is-size-${ size } has-${ columns }-columns${
			dropCap ? ' has-wpbb-drop-cap' : ''
		}`,
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: ALLOWED_BLOCKS,
		...legacyTemplate( TEMPLATE ),
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Text', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Size', 'brigade-blocks-addons' ) }
						value={ size }
						options={ [
							{
								value: 'body',
								label: __( 'Body', 'brigade-blocks-addons' ),
							},
							{
								value: 'lg',
								label: __( 'Lead', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { size: value } )
						}
					/>
					<RangeControl
						label={ __( 'Columns', 'brigade-blocks-addons' ) }
						help={ __(
							'Columns collapse to one on small screens.',
							'brigade-blocks-addons'
						) }
						value={ columns }
						min={ 1 }
						max={ 3 }
						onChange={ ( value ) =>
							setAttributes( { columns: value || 1 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Drop cap', 'brigade-blocks-addons' ) }
						checked={ dropCap }
						onChange={ ( value ) =>
							setAttributes( { dropCap: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}
