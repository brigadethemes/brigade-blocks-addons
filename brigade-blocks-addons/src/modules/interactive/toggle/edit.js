import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	RichText,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import { PanelBody } from '@wordpress/components';
import Segmented from '../../../shared/segmented';
import { legacyTemplate } from '../../../shared/compat';

export const TEMPLATE = [
	[
		'wpbb/toggle-panel',
		{},
		[
			[
				'core/paragraph',
				{
					content: __(
						'Monthly content — e.g. a row of pricing tables.',
						'brigade-blocks-addons'
					),
				},
			],
		],
	],
	[
		'wpbb/toggle-panel',
		{},
		[
			[
				'core/paragraph',
				{ content: __( 'Yearly content.', 'brigade-blocks-addons' ) },
			],
		],
	],
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const { labelSecondary, badge, control, justify } = attributes;
	const [ active, setActive ] = useState( 0 );

	const blockProps = useBlockProps( {
		className: `wpbb-toggle is-justify-${ justify }`,
	} );
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'wpbb-toggle__panels' },
		{
			...legacyTemplate( TEMPLATE ),
			templateLock: 'all',
			allowedBlocks: [ 'wpbb/toggle-panel' ],
		}
	);

	const label = ( key, index, placeholder ) => (
		<span
			className={ `wpbb-toggle__label${
				active === index ? ' is-active' : ''
			}` }
			onClick={ () => setActive( index ) }
			role="presentation"
		>
			<RichText
				tagName="span"
				value={ attributes[ key ] }
				onChange={ ( value ) => setAttributes( { [ key ]: value } ) }
				onFocus={ () => setActive( index ) }
				placeholder={ placeholder }
				allowedFormats={ [] }
			/>
		</span>
	);

	return (
		<>
			<BlockControls group="block">
				<AlignmentControl
					value={ justify }
					onChange={ ( value ) =>
						setAttributes( { justify: value || 'center' } )
					}
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Toggle', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Control', 'brigade-blocks-addons' ) }
						value={ control }
						options={ [
							{
								value: 'switch',
								label: __( 'Switch', 'brigade-blocks-addons' ),
							},
							{
								value: 'segmented',
								label: __(
									'Segmented',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ ( value ) =>
							setAttributes( { control: value } )
						}
					/>
					<p className="components-base-control__help">
						{ __(
							'Click a label on the canvas to edit that panel. Visitors see the first panel on load.',
							'brigade-blocks-addons'
						) }
					</p>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				<div className={ `wpbb-toggle__control is-${ control }` }>
					{ label(
						'labelPrimary',
						0,
						__( 'Monthly', 'brigade-blocks-addons' )
					) }
					{ control === 'switch' && (
						<button
							type="button"
							className="wpbb-toggle__switch"
							role="switch"
							aria-checked={ active === 1 }
							aria-label={
								labelSecondary ||
								__( 'Second option', 'brigade-blocks-addons' )
							}
							onClick={ () => setActive( active ? 0 : 1 ) }
						/>
					) }
					{ label(
						'labelSecondary',
						1,
						__( 'Yearly', 'brigade-blocks-addons' )
					) }
					<RichText
						tagName="span"
						className={ `wpbb-toggle__badge${
							badge ? '' : ' is-empty'
						}` }
						value={ badge }
						onChange={ ( value ) =>
							setAttributes( { badge: value } )
						}
						placeholder={ __( 'Badge', 'brigade-blocks-addons' ) }
						allowedFormats={ [] }
					/>
				</div>
				<div { ...innerBlocksProps } />
				<style>
					{ `#block-${ clientId } > .wpbb-toggle__panels > .wp-block-wpbb-toggle-panel:not(:nth-child(${
						active + 1
					})) { display: none; }` }
				</style>
			</div>
		</>
	);
}
