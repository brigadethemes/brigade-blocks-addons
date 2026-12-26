import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import metadata from './block.json';
import Edit, { TEMPLATE } from './edit';
import { blockIcon } from '../../../shared/icons';

registerBlockType( metadata.name, {
	icon: blockIcon( 'image' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
} );
