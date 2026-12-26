import { registerBlockType } from '@wordpress/blocks';
import { InnerBlocks } from '@wordpress/block-editor';
import metadata from './block.json';
import Edit, { TEMPLATE } from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'sliders' ),
	edit: Edit,
	template: TEMPLATE,
	save: () => <InnerBlocks.Content />,
} );
