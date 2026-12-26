import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	InnerBlocks,
	useBlockProps,
	useInnerBlocksProps,
} from '@wordpress/block-editor';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import { legacyTemplate } from '../../../shared/compat';

const TEMPLATE = [
	[
		'core/paragraph',
		{ placeholder: __( 'Panel content…', 'brigade-blocks-addons' ) },
	],
];

function Edit() {
	const blockProps = useBlockProps( { className: 'wpbb-toggle__panel' } );
	// The parent locks the two panels; their content stays free to edit.
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		...legacyTemplate( TEMPLATE ),
		templateLock: false,
	} );
	return <div { ...innerBlocksProps } />;
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'layout' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
} );
