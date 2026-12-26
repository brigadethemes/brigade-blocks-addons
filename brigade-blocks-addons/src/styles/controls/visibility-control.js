/**
 * Style & Layout Engine — Responsive visibility control.
 * Stored as `adv.hide` (devices the block is hidden on); output is CSS only, and the
 * block stays in the editor (faded) so it can still be edited.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __, sprintf } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { DEVICE_LABELS } from '../utils';

export function ResponsivePanel( { c } ) {
	const hide = c.adv.hide || [];
	const show = ( device, on ) => {
		const next = on
			? hide.filter( ( d ) => d !== device )
			: [ ...new Set( [ ...hide, device ] ) ];
		c.setAdv( { hide: next.length ? next : undefined } );
	};
	return (
		<PanelBody
			title={ __( 'Visibility', 'brigade-blocks-addons' ) }
			initialOpen={ hide.length > 0 }
		>
			{ [ 'desktop', 'tablet', 'mobile' ].map( ( d ) => (
				<ToggleControl
					key={ d }
					label={ sprintf(
						/* translators: %s: device name, e.g. desktop */
						__( 'Show on %s', 'brigade-blocks-addons' ),
						DEVICE_LABELS[ d ].toLowerCase()
					) }
					checked={ ! hide.includes( d ) }
					onChange={ ( on ) => show( d, on ) }
					__nextHasNoMarginBottom
				/>
			) ) }
			<p className="wpbb-sc-help">
				{ __(
					'Hidden blocks stay in the editor (faded) so you can still edit them.',
					'brigade-blocks-addons'
				) }
			</p>
		</PanelBody>
	);
}
