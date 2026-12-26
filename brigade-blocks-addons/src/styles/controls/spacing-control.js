/**
 * Style & Layout Engine — Spacing control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import {
	PanelBody,
	__experimentalBoxControl as BoxControl,
} from '@wordpress/components';
import { UNITS, Title, PanelFooter } from './shared';

export function SpacingPanel( { c } ) {
	return (
		<PanelBody
			title={
				<Title device={ c.device } responsive>
					{ __( 'Spacing', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen={ false }
		>
			{ c.has( 'margin' ) && (
				<BoxControl
					label={ __( 'Margin', 'brigade-blocks-addons' ) }
					values={ c.get( 'margin' ) }
					placeholder={ undefined }
					units={ UNITS.filter( ( u ) =>
						[ 'px', '%', 'em', 'rem', 'vh', 'vw' ].includes(
							u.value
						)
					) }
					inputProps={ { min: -500 } }
					onChange={ ( v ) => c.set( 'margin', v ) }
					allowReset
					__next40pxDefaultSize
				/>
			) }
			{ c.has( 'padding' ) && (
				<BoxControl
					label={ __( 'Padding', 'brigade-blocks-addons' ) }
					values={ c.get( 'padding' ) }
					units={ UNITS.filter( ( u ) =>
						[ 'px', '%', 'em', 'rem', 'vh', 'vw' ].includes(
							u.value
						)
					) }
					onChange={ ( v ) => c.set( 'padding', v ) }
					allowReset
					__next40pxDefaultSize
				/>
			) }
			<PanelFooter onReset={ () => c.reset( [ 'margin', 'padding' ] ) } />
		</PanelBody>
	);
}
