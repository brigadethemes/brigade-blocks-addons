/**
 * Segmented control (thin wrapper so blocks don't each import experimental APIs).
 */
import {
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from '@wordpress/components';

/**
 * @param {Object}   props
 * @param {string}   props.label    Label.
 * @param {string}   props.value    Current value.
 * @param {Array}    props.options  [{ value, label }].
 * @param {Function} props.onChange Change handler.
 */
export default function Segmented( { label, value, options, onChange } ) {
	return (
		<ToggleGroupControl
			label={ label }
			value={ value }
			isBlock
			onChange={ onChange }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		>
			{ options.map( ( option ) => (
				<ToggleGroupControlOption
					key={ option.value }
					value={ option.value }
					label={ option.label }
				/>
			) ) }
		</ToggleGroupControl>
	);
}
