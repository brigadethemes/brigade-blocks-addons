/**
 * Inspector panel for the shared carousel attributes
 * (showArrows, showDots, loop, autoplay, autoplayDelay).
 */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, RangeControl } from '@wordpress/components';

/**
 * @param {Object}   props
 * @param {Object}   props.attributes    Block attributes.
 * @param {Function} props.setAttributes Attribute setter.
 */
export default function CarouselPanel( { attributes: a, setAttributes } ) {
	const toggle = ( key, label, help ) => (
		<ToggleControl
			label={ label }
			help={ help }
			checked={ a[ key ] }
			onChange={ ( value ) => setAttributes( { [ key ]: value } ) }
			__nextHasNoMarginBottom
		/>
	);
	return (
		<PanelBody
			title={ __( 'Carousel', 'brigade-blocks-addons' ) }
			initialOpen={ false }
		>
			{ toggle( 'showArrows', __( 'Arrows', 'brigade-blocks-addons' ) ) }
			{ toggle( 'showDots', __( 'Dots', 'brigade-blocks-addons' ) ) }
			{ toggle( 'loop', __( 'Loop', 'brigade-blocks-addons' ) ) }
			{ toggle(
				'autoplay',
				__( 'Autoplay', 'brigade-blocks-addons' ),
				__(
					'Pauses on hover and focus, has a pause button, and never runs for visitors who prefer reduced motion.',
					'brigade-blocks-addons'
				)
			) }
			{ a.autoplay && (
				<RangeControl
					label={ __( 'Delay (seconds)', 'brigade-blocks-addons' ) }
					value={ a.autoplayDelay / 1000 }
					min={ 2 }
					max={ 15 }
					onChange={ ( v ) =>
						setAttributes( { autoplayDelay: ( v ?? 5 ) * 1000 } )
					}
					__nextHasNoMarginBottom
					__next40pxDefaultSize
				/>
			) }
		</PanelBody>
	);
}
