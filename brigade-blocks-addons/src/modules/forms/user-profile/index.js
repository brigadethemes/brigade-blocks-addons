import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';
import '../login-form/editor.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'users' ),
	edit: Edit,
	save: () => null,
} );
