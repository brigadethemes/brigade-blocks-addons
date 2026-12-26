import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	useBlockProps,
	InspectorControls,
	RichText,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import metadata from './block.json';
import { blockIcon, Icon, IconPicker } from '../../../shared/icons';

function Edit( { attributes, setAttributes, context } ) {
	const { icon, title, text } = attributes;
	const marker = context[ 'wpbb/stepsMarker' ] || 'number';
	const blockProps = useBlockProps( { className: 'wpbb-step' } );

	return (
		<>
			{ marker === 'icon' && (
				<InspectorControls>
					<PanelBody
						title={ __( 'Step icon', 'brigade-blocks-addons' ) }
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
				<span className="wpbb-step__marker" aria-hidden="true">
					{ marker === 'icon' && <Icon name={ icon } size={ 26 } /> }
				</span>
				<RichText
					tagName="h3"
					className="wpbb-step__title"
					value={ title }
					onChange={ ( value ) => setAttributes( { title: value } ) }
					placeholder={ __( 'Step title', 'brigade-blocks-addons' ) }
					allowedFormats={ [] }
				/>
				<RichText
					tagName="p"
					className="wpbb-step__text"
					value={ text }
					onChange={ ( value ) => setAttributes( { text: value } ) }
					placeholder={ __(
						'What happens in this step?',
						'brigade-blocks-addons'
					) }
				/>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'check-circle' ),
	edit: Edit,
	save: () => null,
} );
