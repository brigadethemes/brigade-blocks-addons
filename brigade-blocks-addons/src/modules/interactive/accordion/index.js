import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import metadata from './block.json';
import Edit, { TEMPLATE } from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';
import './editor.scss';

const item = ( title, inner ) => [
	'wpbb/accordion-item',
	{ title },
	inner || [
		[
			'core/paragraph',
			{
				content: __(
					'Answer or section content…',
					'brigade-blocks-addons'
				),
			},
		],
	],
];

registerBlockType( metadata.name, {
	icon: blockIcon( 'layers' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
	variations: [
		{
			name: 'nested',
			title: __( 'Nested Accordion', 'brigade-blocks-addons' ),
			description: __(
				'Accordion sections that each contain their own accordion — for grouped FAQs and documentation.',
				'brigade-blocks-addons'
			),
			icon: blockIcon( 'layers' ),
			keywords: [ 'nested', 'faq', 'group' ],
			scope: [ 'inserter' ],
			attributes: { variant: 'card', iconStyle: 'chevron' },
			innerBlocks: [
				item( __( 'Getting started', 'brigade-blocks-addons' ), [
					[
						'wpbb/accordion',
						{
							variant: 'divided',
							exclusive: false,
							firstOpen: false,
							titleTag: 'h4',
						},
						[
							item(
								__(
									'How do I install it?',
									'brigade-blocks-addons'
								)
							),
							item(
								__(
									'Is there a free plan?',
									'brigade-blocks-addons'
								)
							),
						],
					],
				] ),
				item( __( 'Billing', 'brigade-blocks-addons' ), [
					[
						'wpbb/accordion',
						{
							variant: 'divided',
							exclusive: false,
							firstOpen: false,
							titleTag: 'h4',
						},
						[
							item(
								__(
									'Which payment methods do you accept?',
									'brigade-blocks-addons'
								)
							),
							item(
								__(
									'Can I cancel anytime?',
									'brigade-blocks-addons'
								)
							),
						],
					],
				] ),
			],
		},
	],
} );
