import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import metadata from './block.json';
import Edit, { TEMPLATE } from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'pen' ),
	edit: Edit,
	template: TEMPLATE,
	// Inner blocks are saved as post content; the wrapper itself is rendered by render.php.
	save: () => <InnerBlocks.Content />,
} );
