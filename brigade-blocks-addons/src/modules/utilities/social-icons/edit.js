import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody, RangeControl, ToggleControl } from '@wordpress/components';
import Segmented from '../../../shared/segmented';
import {
	SocialList,
	SocialItemsControl,
	SOCIAL_STYLES,
	SOCIAL_SHAPES,
} from '../../../shared/social';

export default function Edit( { attributes: a, setAttributes } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const blockProps = useBlockProps( {
		className: `wpbb-social-icons is-justify-${ a.justify }`,
		style: { '--wpbb-social-gap': `${ a.gap }px` },
	} );

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ a.justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value || 'left' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Networks', 'brigade-blocks-addons' ) }>
					<SocialItemsControl
						items={ a.items }
						onChange={ set( 'items' ) }
					/>
				</PanelBody>
				<PanelBody title={ __( 'Icons', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Style', 'brigade-blocks-addons' ) }
						value={ a.iconStyle }
						options={ SOCIAL_STYLES }
						onChange={ set( 'iconStyle' ) }
					/>
					{ a.iconStyle !== 'plain' && (
						<Segmented
							label={ __( 'Shape', 'brigade-blocks-addons' ) }
							value={ a.shape }
							options={ SOCIAL_SHAPES }
							onChange={ set( 'shape' ) }
						/>
					) }
					<RangeControl
						label={ __(
							'Icon size (px)',
							'brigade-blocks-addons'
						) }
						value={ a.size }
						min={ 12 }
						max={ 40 }
						onChange={ ( v ) => setAttributes( { size: v || 18 } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<RangeControl
						label={ __( 'Spacing (px)', 'brigade-blocks-addons' ) }
						value={ a.gap }
						min={ 0 }
						max={ 48 }
						onChange={ ( v ) => setAttributes( { gap: v ?? 10 } ) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Show names', 'brigade-blocks-addons' ) }
						checked={ a.showLabels }
						onChange={ set( 'showLabels' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Open in new tab',
							'brigade-blocks-addons'
						) }
						checked={ a.newTab }
						onChange={ set( 'newTab' ) }
						help={ __(
							'Email links always open in the mail app.',
							'brigade-blocks-addons'
						) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ a.items.length ? (
					<SocialList
						items={ a.items }
						style={ a.iconStyle }
						shape={ a.shape }
						size={ a.size }
						labels={ a.showLabels }
						showEmpty
					/>
				) : (
					<p className="wpbb-social-icons__empty">
						{ __(
							'Add networks in the block settings.',
							'brigade-blocks-addons'
						) }
					</p>
				) }
			</div>
		</>
	);
}
