/**
 * A labelled group of checkboxes (fieldset + legend), for multi-choice settings.
 */
import { CheckboxControl } from '@wordpress/components';

/**
 * @param {Object}   props
 * @param {string}   props.label       Group label.
 * @param {string}   [props.help]      Help text.
 * @param {Object[]} props.options     { value, label, disabled? }.
 * @param {Function} props.isChecked   Receives a value; returns whether it is checked.
 * @param {Function} props.onToggle    Receives the toggled value.
 * @param {string}   [props.className] Extra class for the options wrapper.
 */
export default function CheckboxGroup( {
	label,
	help,
	options,
	isChecked,
	onToggle,
	className = '',
} ) {
	return (
		<fieldset className="wpbb-checkbox-group components-base-control">
			<legend className="components-base-control__label">
				{ label }
			</legend>
			<div className={ className }>
				{ options.map( ( option ) => (
					<CheckboxControl
						key={ option.value }
						label={ option.label }
						checked={ isChecked( option.value ) }
						disabled={ option.disabled }
						onChange={ () => onToggle( option.value ) }
						__nextHasNoMarginBottom
					/>
				) ) }
			</div>
			{ help && (
				<p className="components-base-control__help">{ help }</p>
			) }
		</fieldset>
	);
}
