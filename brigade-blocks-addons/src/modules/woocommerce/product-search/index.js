import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';
import '../products/editor.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'search' ),
	edit: Edit,
	save: () => null,
} );
