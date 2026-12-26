/**
 * Style & Layout Engine — Custom attributes control.
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import { TextControl, Button, BaseControl } from '@wordpress/components';

/**
 * Rendered into WordPress's own Advanced panel (next to "Additional CSS class" and the
 * anchor), so all block-level attributes live in one place.
 * @param {Object}   root0
 * @param {Object}   root0.adv
 * @param {Function} root0.setAdv
 */
export function AttributesControl( { adv, setAdv } ) {
	const attrs = adv.attrs || [];
	const setAttrs = ( next ) =>
		setAdv( { attrs: next.length ? next : undefined } );
	return (
		<BaseControl
			__nextHasNoMarginBottom
			id="wpbb-sc-attrs"
			label={ __( 'Custom attributes', 'brigade-blocks-addons' ) }
			help={ __(
				'Allowed: data-*, title, aria-label, aria-describedby, lang, dir.',
				'brigade-blocks-addons'
			) }
		>
			{ attrs.map( ( a, i ) => (
				<div key={ i } className="wpbb-sc-row">
					<TextControl
						placeholder="data-track"
						value={ a.name }
						onChange={ ( name ) =>
							setAttrs(
								attrs.map( ( x, j ) =>
									j === i ? { ...x, name } : x
								)
							)
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						aria-label={ __(
							'Attribute name',
							'brigade-blocks-addons'
						) }
					/>
					<TextControl
						placeholder={ __( 'value', 'brigade-blocks-addons' ) }
						value={ a.value }
						onChange={ ( value ) =>
							setAttrs(
								attrs.map( ( x, j ) =>
									j === i ? { ...x, value } : x
								)
							)
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
						aria-label={ __(
							'Attribute value',
							'brigade-blocks-addons'
						) }
					/>
					<Button
						icon="no-alt"
						size="compact"
						label={ __(
							'Remove attribute',
							'brigade-blocks-addons'
						) }
						onClick={ () =>
							setAttrs( attrs.filter( ( _, j ) => j !== i ) )
						}
					/>
				</div>
			) ) }
			{ attrs.length < 10 && (
				<Button
					variant="secondary"
					icon="plus-alt2"
					onClick={ () =>
						setAttrs( [ ...attrs, { name: '', value: '' } ] )
					}
					__next40pxDefaultSize
				>
					{ __( 'Add attribute', 'brigade-blocks-addons' ) }
				</Button>
			) }
		</BaseControl>
	);
}
