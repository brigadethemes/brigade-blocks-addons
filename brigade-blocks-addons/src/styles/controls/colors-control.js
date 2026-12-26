/**
 * Style & Layout Engine — Colors control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '../color-control';

export function ColorsPanel( { c } ) {
	const link = c.has( 'link' ) && c.state === 'normal';
	return (
		<PanelBody
			title={ __( 'Colors', 'brigade-blocks-addons' ) }
			initialOpen={ false }
		>
			{ c.has( 'color' ) && (
				<ColorControl
					label={ __( 'Text', 'brigade-blocks-addons' ) }
					value={ c.get( 'color' ) }
					onChange={ ( v ) => c.set( 'color', v ) }
					palettes={ c.palettes }
				/>
			) }
			{ link && (
				<>
					<ColorControl
						label={ __( 'Link', 'brigade-blocks-addons' ) }
						value={ c.get( 'linkColor' ) }
						onChange={ ( v ) => c.set( 'linkColor', v ) }
						palettes={ c.palettes }
					/>
					<ColorControl
						label={ __( 'Link hover', 'brigade-blocks-addons' ) }
						value={ c.get( 'linkHoverColor' ) }
						onChange={ ( v ) => c.set( 'linkHoverColor', v ) }
						palettes={ c.palettes }
					/>
				</>
			) }
			<p className="wpbb-sc-help">
				{ __(
					'Background colors are in the Background panel.',
					'brigade-blocks-addons'
				) }
			</p>
		</PanelBody>
	);
}
