/**
 * Style & Layout Engine — State control: Normal / Hover / Focus / Active switcher.
 * Only the states a target declares are offered.
 */
import { __ } from '@wordpress/i18n';
import {
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';
import { STATE_LABELS } from '../utils';

export function StateControl( { states, value, onChange } ) {
	if ( states.length < 2 ) {
		return null;
	}
	return (
		<ToggleGroupControl
			label={ __( 'State', 'brigade-blocks-addons' ) }
			value={ value }
			isBlock
			onChange={ onChange }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		>
			{ states.map( ( s ) => (
				<ToggleGroupControlOption
					key={ s }
					value={ s }
					label={ STATE_LABELS[ s ] }
				/>
			) ) }
		</ToggleGroupControl>
	);
}
