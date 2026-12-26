/**
 * Colour control: swatch button + popover with the theme palette, Dinox tokens and a
 * custom picker. Palette picks are stored as CSS variables (theme presets / --wpbb-*).
 */
import { __ } from '@wordpress/i18n';
import {
	BaseControl,
	Button,
	ColorIndicator,
	ColorPalette,
	Dropdown,
	__experimentalHStack as HStack,
} from '@wordpress/components';
import { toDisplayColor, toStoredColor } from './utils';

export default function ColorControl( {
	label,
	value,
	onChange,
	palettes,
	inherited,
} ) {
	const display = toDisplayColor( value, palettes );
	const shownInherited =
		! value && inherited ? toDisplayColor( inherited, palettes ) : '';

	return (
		<BaseControl __nextHasNoMarginBottom className="wpbb-sc-color">
			<Dropdown
				popoverProps={ {
					placement: 'left-start',
					offset: 36,
					shift: true,
				} }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						className="wpbb-sc-color__toggle"
						onClick={ onToggle }
						aria-expanded={ isOpen }
						__next40pxDefaultSize
					>
						<HStack justify="flex-start">
							<ColorIndicator
								colorValue={
									display || shownInherited || undefined
								}
								className={ ! value ? 'is-empty' : undefined }
							/>
							<span>{ label }</span>
							{ value && (
								<span className="wpbb-sc-color__value">
									{ value.startsWith( 'var(' )
										? __(
												'Preset',
												'brigade-blocks-addons'
										  )
										: value }
								</span>
							) }
						</HStack>
					</Button>
				) }
				renderContent={ () => (
					<div className="wpbb-sc-color__popover">
						<ColorPalette
							colors={ palettes }
							value={ display }
							onChange={ ( hex ) =>
								onChange( toStoredColor( hex, palettes ) )
							}
							enableAlpha
							clearable
							__experimentalIsRenderedInSidebar
						/>
					</div>
				) }
			/>
		</BaseControl>
	);
}
