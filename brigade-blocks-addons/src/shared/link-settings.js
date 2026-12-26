/**
 * Inspector controls for a link: URL, new tab, nofollow.
 */
import { __ } from '@wordpress/i18n';
import { ToggleControl } from '@wordpress/components';
import { URLInput } from '@wordpress/block-editor';

/**
 * @param {Object}   props
 * @param {string}   props.url            URL.
 * @param {boolean}  props.newTab         Open in new tab.
 * @param {boolean}  [props.nofollow]     Add rel=nofollow.
 * @param {Function} props.onChange       Receives a partial { url, newTab, nofollow }.
 * @param {boolean}  [props.showNofollow]
 */
export default function LinkSettings( {
	url,
	newTab,
	nofollow,
	onChange,
	showNofollow = true,
} ) {
	return (
		<div className="wpbb-link-settings">
			<URLInput
				label={ __( 'Link', 'brigade-blocks-addons' ) }
				value={ url || '' }
				onChange={ ( value ) => onChange( { url: value } ) }
				__nextHasNoMarginBottom
			/>
			{ !! url && (
				<>
					<ToggleControl
						label={ __(
							'Open in new tab',
							'brigade-blocks-addons'
						) }
						checked={ !! newTab }
						onChange={ ( value ) => onChange( { newTab: value } ) }
						__nextHasNoMarginBottom
					/>
					{ showNofollow && (
						<ToggleControl
							label={ __(
								'Add rel="nofollow"',
								'brigade-blocks-addons'
							) }
							checked={ !! nofollow }
							onChange={ ( value ) =>
								onChange( { nofollow: value } )
							}
							__nextHasNoMarginBottom
						/>
					) }
				</>
			) }
		</div>
	);
}
