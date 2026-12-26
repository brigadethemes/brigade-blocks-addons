import { __ } from '@wordpress/i18n';
import { useBlockProps, PlainText } from '@wordpress/block-editor';
import { Icon } from '../../../shared/icons';

export default function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps( { className: 'wpbb-shortcode-editor' } );

	return (
		<div { ...blockProps }>
			<span className="wpbb-shortcode-editor__label">
				<Icon name="code" size={ 18 } />
				{ __( 'Shortcode', 'brigade-blocks-addons' ) }
			</span>
			<PlainText
				className="wpbb-shortcode-editor__input"
				value={ attributes.text }
				onChange={ ( text ) => setAttributes( { text } ) }
				placeholder={ __(
					'[your_shortcode]',
					'brigade-blocks-addons'
				) }
				aria-label={ __( 'Shortcode text', 'brigade-blocks-addons' ) }
			/>
		</div>
	);
}
