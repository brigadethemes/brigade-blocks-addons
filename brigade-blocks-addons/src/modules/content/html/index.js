import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import { blockIcon } from '../../../shared/icons';
import './editor.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'code' ),
	edit: Edit,
	save: () => null,
} );
