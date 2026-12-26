import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	InnerBlocks,
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import './style.scss';
import { legacyTemplate } from '../../../shared/compat';

const step = ( date, title, icon, text ) => [
	'wpbb/timeline-item',
	{ date, title, icon },
	[ [ 'core/paragraph', { content: text } ] ],
];

const TEMPLATE = [
	step(
		'2019',
		__( 'Founded', 'brigade-blocks-addons' ),
		'lightbulb',
		__(
			'Two designers and a developer start the studio.',
			'brigade-blocks-addons'
		)
	),
	step(
		'2021',
		__( 'First 100 clients', 'brigade-blocks-addons' ),
		'users',
		__(
			'We grow into a full-service team of twelve.',
			'brigade-blocks-addons'
		)
	),
	step(
		'2024',
		__( 'Going global', 'brigade-blocks-addons' ),
		'globe',
		__( 'Offices open in London and Singapore.', 'brigade-blocks-addons' )
	),
];

function Edit( { attributes, setAttributes, isSelected } ) {
	const { layout, marker } = attributes;
	const blockProps = useBlockProps( {
		className: `wpbb-timeline is-layout-${ layout } is-marker-${ marker }`,
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: [ 'wpbb/timeline-item' ],
		...legacyTemplate( TEMPLATE ),
		renderAppender: isSelected ? InnerBlocks.ButtonBlockAppender : false,
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Timeline', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ layout }
						options={ [
							{
								value: 'left',
								label: __(
									'One side',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'alternate',
								label: __(
									'Alternate',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { layout: value } )
						}
					/>
					<Segmented
						label={ __( 'Marker', 'brigade-blocks-addons' ) }
						value={ marker }
						options={ [
							{
								value: 'dot',
								label: __( 'Dot', 'brigade-blocks-addons' ),
							},
							{
								value: 'number',
								label: __( 'Number', 'brigade-blocks-addons' ),
							},
							{
								value: 'icon',
								label: __( 'Icon', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { marker: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'clock' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
} );
