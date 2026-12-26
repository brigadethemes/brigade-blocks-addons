import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import {
	useBlockProps,
	useInnerBlocksProps,
	RichText,
	InspectorControls,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { legacyTemplate } from '../../../shared/compat';

export const TEMPLATE = [
	[
		'core/paragraph',
		{ placeholder: __( 'Add content…', 'brigade-blocks-addons' ) },
	],
];

export default function Edit( {
	attributes,
	setAttributes,
	context,
	clientId,
} ) {
	const { title, open } = attributes;
	const TitleTag = context[ 'wpbb/accordionTitleTag' ] || 'h3';
	const index = useSelect(
		( select ) => select( blockEditorStore ).getBlockIndex( clientId ),
		[ clientId ]
	);
	// Same rule as render.php: open when set so, or when it is the first item and the
	// accordion opens its first item. The editor starts in that state, so styles for the
	// open ("active") state preview on exactly the items visitors will see open.
	const openOnLoad =
		open ||
		( index === 0 && context[ 'wpbb/accordionFirstOpen' ] !== false );
	const [ collapsed, setCollapsed ] = useState( ! openOnLoad );

	const blockProps = useBlockProps( {
		className: `wpbb-accordion__item${ collapsed ? '' : ' is-open' }`,
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpbb-accordion__content' },
		legacyTemplate( TEMPLATE )
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Item', 'brigade-blocks-addons' ) }>
					<ToggleControl
						label={ __(
							'Open by default',
							'brigade-blocks-addons'
						) }
						checked={ open }
						onChange={ ( value ) =>
							setAttributes( { open: value } )
						}
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className="wpbb-accordion__header">
					<RichText
						tagName={ TitleTag }
						className="wpbb-accordion__title"
						value={ title }
						onChange={ ( value ) =>
							setAttributes( { title: value } )
						}
						placeholder={ __(
							'Question or section title',
							'brigade-blocks-addons'
						) }
						allowedFormats={ [ 'core/bold', 'core/italic' ] }
					/>
					<button
						type="button"
						className="wpbb-accordion__icon"
						onClick={ () => setCollapsed( ! collapsed ) }
						aria-expanded={ ! collapsed }
						aria-label={
							collapsed
								? __(
										'Expand in editor',
										'brigade-blocks-addons'
								  )
								: __(
										'Collapse in editor',
										'brigade-blocks-addons'
								  )
						}
					/>
				</div>
				{ ! collapsed && <div { ...innerBlocksProps } /> }
			</div>
		</>
	);
}
