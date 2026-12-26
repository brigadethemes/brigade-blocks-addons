import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import { IconPicker } from '../../../shared/icons';
import BadgeControls, { Badge } from '../../../shared/badge-controls';
import LinkSettings from '../../../shared/link-settings';

export default function Edit( { attributes, setAttributes } ) {
	const { icon, justify, label, url, newTab, nofollow } = attributes;
	const blockProps = useBlockProps( {
		className: `wpbb-icon-block is-justify-${ justify }`,
	} );

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Icon', 'brigade-blocks-addons' ) }>
					<IconPicker
						value={ icon }
						onChange={ ( value ) =>
							setAttributes( { icon: value } )
						}
					/>
					<BadgeControls
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				</PanelBody>
				<PanelBody
					title={ __(
						'Link & accessibility',
						'brigade-blocks-addons'
					) }
					initialOpen={ false }
				>
					<LinkSettings
						url={ url }
						newTab={ newTab }
						nofollow={ nofollow }
						onChange={ setAttributes }
					/>
					<TextControl
						label={ __(
							'Accessible label',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Describe the icon or link purpose. Leave empty for decorative icons.',
							'brigade-blocks-addons'
						) }
						value={ label }
						onChange={ ( value ) =>
							setAttributes( { label: value } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<Badge attributes={ attributes } />
			</div>
		</>
	);
}
