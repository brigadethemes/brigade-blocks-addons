import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { PanelBody, RangeControl } from '@wordpress/components';

export default function Edit( { attributes, setAttributes } ) {
	const { height, heightTablet, heightMobile } = attributes;
	const blockProps = useBlockProps( {
		className: 'wpbb-spacer',
		style: { '--wpbb-spacer': `${ height }px` },
	} );

	const range = ( label, key, help ) => (
		<RangeControl
			label={ label }
			help={ help }
			value={ attributes[ key ] }
			min={ 0 }
			max={ 400 }
			allowReset
			resetFallbackValue={ key === 'height' ? 48 : 0 }
			onChange={ ( value ) => setAttributes( { [ key ]: value || 0 } ) }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Height', 'brigade-blocks-addons' ) }>
					{ range(
						__( 'Desktop (px)', 'brigade-blocks-addons' ),
						'height'
					) }
					{ range(
						__( 'Tablet (px)', 'brigade-blocks-addons' ),
						'heightTablet',
						__(
							'0 inherits desktop. Applies below 1024px.',
							'brigade-blocks-addons'
						)
					) }
					{ range(
						__( 'Mobile (px)', 'brigade-blocks-addons' ),
						'heightMobile',
						__(
							'0 inherits tablet. Applies below 600px.',
							'brigade-blocks-addons'
						)
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<span className="wpbb-spacer__label">
					{ sprintf(
						/* translators: 1: desktop, 2: tablet, 3: mobile height in px */
						__(
							'Spacer · %1$s / %2$s / %3$s px',
							'brigade-blocks-addons'
						),
						height,
						heightTablet || '–',
						heightMobile || '–'
					) }
				</span>
			</div>
		</>
	);
}
