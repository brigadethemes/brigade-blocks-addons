/**
 * Shared icon library — the same JSON the PHP renderer reads.
 */
import { useState, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Button, Dropdown, SearchControl } from '@wordpress/components';
import ICONS from '../../assets/icons/icons.json';

export { ICONS };

/**
 * Inline SVG icon. Markup comes from the bundled, trusted icon JSON only.
 *
 * @param {Object} props
 * @param {string} props.name        Icon slug.
 * @param {number} [props.size]      Pixel size.
 * @param {string} [props.className] Extra class.
 */
export function Icon( { name, size = 24, className = '' } ) {
	const icon = ICONS[ name ];
	if ( ! icon ) {
		return null;
	}
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			width={ size }
			height={ size }
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={ `wpbb-icon ${ className }`.trim() }
			aria-hidden="true"
			focusable="false"
			dangerouslySetInnerHTML={ { __html: icon.body } }
		/>
	);
}

/**
 * Block inserter icon in the Dinox brand color.
 *
 * @param {string} name Icon slug.
 */
export function blockIcon( name ) {
	return {
		src: <Icon name={ name } size={ 24 } />,
		foreground: '#f26440',
	};
}

/**
 * Searchable icon picker for the block inspector.
 *
 * @param {Object}   props
 * @param {string}   props.value       Selected slug.
 * @param {Function} props.onChange    Change handler.
 * @param {boolean}  [props.allowNone] Show a "None" option.
 * @param {string}   [props.label]     Control label.
 */
export function IconPicker( { value, onChange, allowNone = false, label } ) {
	const [ search, setSearch ] = useState( '' );
	const filtered = useMemo( () => {
		const term = search.trim().toLowerCase();
		return Object.entries( ICONS ).filter(
			( [ slug, icon ] ) =>
				! term ||
				slug.includes( term ) ||
				icon.label.toLowerCase().includes( term )
		);
	}, [ search ] );

	return (
		<div className="wpbb-icon-picker">
			<p className="wpbb-icon-picker__label">
				{ label || __( 'Icon', 'brigade-blocks-addons' ) }
			</p>
			<Dropdown
				popoverProps={ { placement: 'left-start' } }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						variant="secondary"
						onClick={ onToggle }
						aria-expanded={ isOpen }
						className="wpbb-icon-picker__toggle"
					>
						{ value && ICONS[ value ] ? (
							<>
								<Icon name={ value } size={ 20 } />
								<span>{ ICONS[ value ].label }</span>
							</>
						) : (
							<span>
								{ __( 'Choose icon', 'brigade-blocks-addons' ) }
							</span>
						) }
					</Button>
				) }
				renderContent={ ( { onClose } ) => (
					<div className="wpbb-icon-picker__panel">
						<SearchControl
							value={ search }
							onChange={ setSearch }
							placeholder={ __(
								'Search icons',
								'brigade-blocks-addons'
							) }
							__nextHasNoMarginBottom
						/>
						<div className="wpbb-icon-picker__grid" role="listbox">
							{ allowNone && (
								<Button
									className="wpbb-icon-picker__item"
									isPressed={ ! value }
									onClick={ () => {
										onChange( '' );
										onClose();
									} }
									label={ __(
										'None',
										'brigade-blocks-addons'
									) }
									showTooltip
								>
									<span aria-hidden="true">∅</span>
								</Button>
							) }
							{ filtered.map( ( [ slug, icon ] ) => (
								<Button
									key={ slug }
									className="wpbb-icon-picker__item"
									isPressed={ value === slug }
									onClick={ () => {
										onChange( slug );
										onClose();
									} }
									label={ icon.label }
									showTooltip
								>
									<Icon name={ slug } size={ 22 } />
								</Button>
							) ) }
						</div>
					</div>
				) }
			/>
		</div>
	);
}
