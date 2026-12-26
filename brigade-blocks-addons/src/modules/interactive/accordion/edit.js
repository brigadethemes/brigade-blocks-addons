import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	InnerBlocks,
} from '@wordpress/block-editor';
import { PanelBody, SelectControl, ToggleControl } from '@wordpress/components';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

export const TEMPLATE = [
	[
		'wpbb/accordion-item',
		{ title: __( 'What services do you offer?', 'brigade-blocks-addons' ) },
		[
			[
				'core/paragraph',
				{
					content: __(
						'Strategy, design and development for ambitious teams.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
	[
		'wpbb/accordion-item',
		{
			title: __(
				'How long does a project take?',
				'brigade-blocks-addons'
			),
		},
		[
			[
				'core/paragraph',
				{
					content: __(
						'Most websites launch within six to ten weeks.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
	[
		'wpbb/accordion-item',
		{
			title: __(
				'Do you offer support after launch?',
				'brigade-blocks-addons'
			),
		},
		[
			[
				'core/paragraph',
				{
					content: __(
						'Yes — every plan includes three months of support.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
];

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const {
		variant,
		iconStyle,
		iconPosition,
		titleTag,
		exclusive,
		firstOpen,
		faqSchema,
	} = attributes;

	const blockProps = useBlockProps( {
		className: `wpbb-accordion is-variant-${ variant } is-icon-${ iconStyle } is-icon-${ iconPosition }`,
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: [ 'wpbb/accordion-item' ],
		...legacyTemplate( TEMPLATE ),
		renderAppender: isSelected ? InnerBlocks.ButtonBlockAppender : false,
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Accordion', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ variant }
						options={ [
							{
								value: 'card',
								label: __( 'Cards', 'brigade-blocks-addons' ),
							},
							{
								value: 'divided',
								label: __( 'Lines', 'brigade-blocks-addons' ),
							},
							{
								value: 'boxed',
								label: __( 'Boxed', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { variant: value } )
						}
					/>
					<Segmented
						label={ __( 'Icon', 'brigade-blocks-addons' ) }
						value={ iconStyle }
						options={ [
							{
								value: 'plus',
								label: __( 'Plus', 'brigade-blocks-addons' ),
							},
							{
								value: 'chevron',
								label: __( 'Chevron', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { iconStyle: value } )
						}
					/>
					<Segmented
						label={ __( 'Icon position', 'brigade-blocks-addons' ) }
						value={ iconPosition }
						options={ [
							{
								value: 'left',
								label: __( 'Left', 'brigade-blocks-addons' ),
							},
							{
								value: 'right',
								label: __( 'Right', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { iconPosition: value } )
						}
					/>
					<SelectControl
						label={ __( 'Title tag', 'brigade-blocks-addons' ) }
						value={ titleTag }
						options={ [ 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ].map(
							( tag ) => ( {
								label: tag.toUpperCase(),
								value: tag,
							} )
						) }
						onChange={ ( value ) =>
							setAttributes( { titleTag: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody title={ __( 'Behaviour', 'brigade-blocks-addons' ) }>
					<ToggleControl
						label={ __(
							'Only one open at a time',
							'brigade-blocks-addons'
						) }
						checked={ exclusive }
						onChange={ ( value ) =>
							setAttributes( { exclusive: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Open the first item',
							'brigade-blocks-addons'
						) }
						checked={ firstOpen }
						onChange={ ( value ) =>
							setAttributes( { firstOpen: value } )
						}
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Add FAQ schema (SEO)',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Outputs FAQPage structured data so search engines can show your questions and answers. Use once per page.',
							'brigade-blocks-addons'
						) }
						checked={ faqSchema }
						onChange={ ( value ) =>
							setAttributes( { faqSchema: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}
