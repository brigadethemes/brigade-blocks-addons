import { registerBlockType } from '@wordpress/blocks';
import metadata from './block.json';
import Edit from './edit';
import { blockIcon } from '../../../shared/icons';
import './style.scss';

registerBlockType( metadata.name, {
	icon: blockIcon( 'arrow-up-right' ),
	edit: Edit,
	save: () => null,
} );
