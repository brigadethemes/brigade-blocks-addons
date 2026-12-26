/**
 * Style & Layout Engine — Responsive control: the device switcher shared by every panel.
 * It drives the editor's own preview device, so the canvas always shows the screen size
 * being edited. Breakpoints come from the central schema (wpbb_style_breakpoints).
 */
import { __, sprintf } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { SCHEMA } from '../compiler';
import { DEVICE_LABELS } from '../utils';

const DEVICE_ICONS = {
	desktop: 'desktop',
	tablet: 'tablet',
	mobile: 'smartphone',
};

export function ResponsiveControl( { device, onChange } ) {
	const bp = SCHEMA.breakpoints;
	const notes = {
		desktop: __( 'Editing desktop (base) values', 'brigade-blocks-addons' ),
		tablet: sprintf(
			/* translators: %d: breakpoint in pixels */
			__(
				'Screens up to %dpx; empty values inherit desktop',
				'brigade-blocks-addons'
			),
			bp.tablet
		),
		mobile: sprintf(
			/* translators: %d: breakpoint in pixels */
			__(
				'Screens up to %dpx; empty values inherit tablet, then desktop',
				'brigade-blocks-addons'
			),
			bp.mobile
		),
	};
	return (
		<div
			className="wpbb-sc-devices"
			role="group"
			aria-label={ __( 'Device', 'brigade-blocks-addons' ) }
		>
			{ [ 'desktop', 'tablet', 'mobile' ].map( ( d ) => (
				<Button
					key={ d }
					icon={ DEVICE_ICONS[ d ] }
					label={ DEVICE_LABELS[ d ] }
					isPressed={ device === d }
					onClick={ () => onChange( d ) }
					size="compact"
				/>
			) ) }
			<span className="wpbb-sc-devices__note">{ notes[ device ] }</span>
		</div>
	);
}
