import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	InnerBlocks,
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import metadata from './block.json';
import { blockIcon, Icon, IconPicker } from '../../../shared/icons';
import { legacyTemplate } from '../../../shared/compat';

const TEMPLATE = [
	[
		'core/paragraph',
		{ placeholder: __( 'What happened?', 'brigade-blocks-addons' ) },
	],
];

function Edit( { attributes, setAttributes, context } ) {
	const { date, title, icon } = attributes;
	const marker = context[ 'wpbb/timelineMarker' ] || 'icon';
	const blockProps = useBlockProps( { className: 'wpbb-timeline__item' } );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpbb-timeline__content' },
		legacyTemplate( TEMPLATE )
	);

	return (
		<>
			{ marker === 'icon' && (
				<InspectorControls>
					<PanelBody
						title={ __( 'Marker icon', 'brigade-blocks-addons' ) }
					>
						<IconPicker
							value={ icon }
							onChange={ ( value ) =>
								setAttributes( { icon: value } )
							}
						/>
					</PanelBody>
				</InspectorControls>
			) }
			<div { ...blockProps }>
				<span className="wpbb-timeline__marker" aria-hidden="true">
					{ marker === 'icon' && <Icon name={ icon } size={ 20 } /> }
				</span>
				<div className="wpbb-timeline__card">
					<RichText
						tagName="span"
						className="wpbb-timeline__date"
						value={ date }
						onChange={ ( value ) =>
							setAttributes( { date: value } )
						}
						placeholder={ __( 'Date', 'brigade-blocks-addons' ) }
						allowedFormats={ [] }
					/>
					<RichText
						tagName="h3"
						className="wpbb-timeline__title"
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						placeholder={ __(
							'Milestone',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<div { ...innerBlocksProps } />
				</div>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'clock' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
} );
