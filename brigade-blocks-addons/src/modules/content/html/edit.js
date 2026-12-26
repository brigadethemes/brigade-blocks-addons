import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import {
	useBlockProps,
	BlockControls,
	PlainText,
} from '@wordpress/block-editor';
import {
	ToolbarGroup,
	ToolbarButton,
	SandBox,
	Notice,
} from '@wordpress/components';

export default function Edit( { attributes, setAttributes, isSelected } ) {
	const { content } = attributes;
	const [ isPreview, setIsPreview ] = useState( false );
	const canUnfiltered = useSelect(
		( select ) =>
			select( 'core/editor' )?.canUserUseUnfilteredHTML?.() ?? true,
		[]
	);
	const blockProps = useBlockProps( { className: 'wpbb-html' } );

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						isPressed={ ! isPreview }
						onClick={ () => setIsPreview( false ) }
					>
						HTML
					</ToolbarButton>
					<ToolbarButton
						isPressed={ isPreview }
						onClick={ () => setIsPreview( true ) }
					>
						{ __( 'Preview', 'brigade-blocks-addons' ) }
					</ToolbarButton>
				</ToolbarGroup>
			</BlockControls>
			<div { ...blockProps }>
				{ ! canUnfiltered && isSelected && (
					<Notice status="info" isDismissible={ false }>
						{ __(
							'Scripts and other unsafe markup will be removed when you save, because your account cannot publish unfiltered HTML.',
							'brigade-blocks-addons'
						) }
					</Notice>
				) }
				{ isPreview && content ? (
					<SandBox html={ content } />
				) : (
					<PlainText
						className="wpbb-html__code"
						value={ content }
						onChange={ ( value ) =>
							setAttributes( { content: value } )
						}
						placeholder={ __(
							'Write HTML…',
							'brigade-blocks-addons'
						) }
						aria-label={ __( 'HTML', 'brigade-blocks-addons' ) }
					/>
				) }
			</div>
		</>
	);
}
