import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';
import './editor.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'play-circle' ),
	edit: Edit,
	save: () => null,
} );
