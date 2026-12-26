import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	InnerBlocks,
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import './style.scss';
import { legacyTemplate } from '../../../shared/compat';

const TEMPLATE = [
	[
		'wpbb/process-step',
		{
			icon: 'message',
			title: __( 'Discover', 'brigade-blocks-addons' ),
			text: __(
				'We learn your goals, audience and constraints.',
				'brigade-blocks-addons'
			),
		},
	],
	[
		'wpbb/process-step',
		{
			icon: 'pen',
			title: __( 'Design', 'brigade-blocks-addons' ),
			text: __(
				'Wireframes and visuals, reviewed together.',
				'brigade-blocks-addons'
			),
		},
	],
	[
		'wpbb/process-step',
		{
			icon: 'code',
			title: __( 'Build', 'brigade-blocks-addons' ),
			text: __(
				'A fast, accessible site on WordPress.',
				'brigade-blocks-addons'
			),
		},
	],
	[
		'wpbb/process-step',
		{
			icon: 'zap',
			title: __( 'Launch', 'brigade-blocks-addons' ),
			text: __(
				'Go live, measure and keep improving.',
				'brigade-blocks-addons'
			),
		},
	],
];

function Edit( { attributes, setAttributes, isSelected } ) {
	const { marker, connector, textAlign } = attributes;
	const blockProps = useBlockProps( {
		className: `wpbb-steps is-marker-${ marker } is-connector-${ connector } has-text-align-${ textAlign }`,
	} );
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: [ 'wpbb/process-step' ],
		...legacyTemplate( TEMPLATE ),
		orientation: 'horizontal',
		renderAppender: isSelected ? InnerBlocks.ButtonBlockAppender : false,
	} );

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ textAlign }
					alignmentControls={ [
						{
							align: 'left',
							title: __( 'Align left', 'brigade-blocks-addons' ),
							icon: 'editor-alignleft',
						},
						{
							align: 'center',
							title: __(
								'Align center',
								'brigade-blocks-addons'
							),
							icon: 'editor-aligncenter',
						},
					] }
					onChange={ ( value ) =>
						setAttributes( { textAlign: value || 'center' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Steps', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Marker', 'brigade-blocks-addons' ) }
						value={ marker }
						options={ [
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
					<Segmented
						label={ __( 'Connector', 'brigade-blocks-addons' ) }
						value={ connector }
						options={ [
							{
								value: 'solid',
								label: __( 'Solid', 'brigade-blocks-addons' ),
							},
							{
								value: 'dashed',
								label: __( 'Dashed', 'brigade-blocks-addons' ),
							},
							{
								value: 'none',
								label: __( 'None', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { connector: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...innerBlocksProps } />
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'trending-up' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
} );
