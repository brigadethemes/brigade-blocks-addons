import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import metadata from './block.json';
import Edit, { template } from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';
import './editor.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'megaphone' ),
	edit: Edit,
	// Blocks register in alphabetical order, so wpbb/button is known by now if it is on.
	template: template(),
	// Only the buttons are saved as inner blocks; everything else is rendered by render.php.
	save: () => <InnerBlocks.Content />,
} );
