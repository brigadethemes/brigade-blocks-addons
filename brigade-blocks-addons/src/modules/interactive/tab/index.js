import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import metadata from './block.json';
import Edit, { TEMPLATE } from './edit';
import { blockIcon } from '../../../shared/icons';

registerBlockType( metadata.name, {
	icon: blockIcon( 'file-text' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
	// List View shows the tab's title instead of "Tab".
	__experimentalLabel: ( attributes, { context } ) =>
		context === 'list-view' && attributes.title
			? attributes.title.replace( /<[^>]+>/g, '' )
			: undefined,
} );
