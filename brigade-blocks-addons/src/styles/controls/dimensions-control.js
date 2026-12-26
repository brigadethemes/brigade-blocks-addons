/**
 * Style & Layout Engine — Sizing control (width, height, min/max, block alignment and,
 * for blocks that support it, boxed content width).
 * Receives the style context `c` (see ../inspector.js).
 */
import { __ } from '@wordpress/i18n';
import { PanelBody, __experimentalGrid as Grid } from '@wordpress/components';
import { Title, Toggle, Unit, ModeLength, PanelFooter, opts } from './shared';

export function DimensionsPanel( { c } ) {
	const dims = c.has( 'dimensions' );
	const custom = __( 'Custom', 'brigade-blocks-addons' );
	return (
		<PanelBody
			title={
				<Title device={ c.device } responsive>
					{ __( 'Sizing', 'brigade-blocks-addons' ) }
				</Title>
			}
			initialOpen={ false }
		>
			{ c.content && (
				<>
					<Toggle
						label={ __( 'Content width', 'brigade-blocks-addons' ) }
						value={ c.content.mode || 'full' }
						options={ opts( [
							[
								'full',
								__( 'Full width', 'brigade-blocks-addons' ),
							],
							[ 'boxed', __( 'Boxed', 'brigade-blocks-addons' ) ],
						] ) }
						onChange={ ( v ) => c.content.setMode( v || 'full' ) }
					/>
					{ c.content.mode === 'boxed' && (
						<>
							<Unit
								c={ c }
								prop="contentWidth"
								label={ __(
									'Content max width',
									'brigade-blocks-addons'
								) }
								min={ 0 }
							/>
							<p className="wpbb-sc-help">
								{ __(
									'The background spans the full container; the content is centred at this width. Empty uses the theme’s wide size.',
									'brigade-blocks-addons'
								) }
							</p>
						</>
					) }
				</>
			) }
			{ dims && (
				<>
					{ ! c.has( 'child' ) && (
						<ModeLength
							c={ c }
							prop="width"
							label={ __( 'Width', 'brigade-blocks-addons' ) }
							modes={ [
								{
									value: 'auto',
									label: __(
										'Auto',
										'brigade-blocks-addons'
									),
									css: 'auto',
								},
								{
									value: 'full',
									label: __(
										'Full',
										'brigade-blocks-addons'
									),
									css: '100%',
								},
								{ value: 'custom', label: custom },
							] }
						/>
					) }
					<ModeLength
						c={ c }
						prop="maxWidth"
						label={ __( 'Max width', 'brigade-blocks-addons' ) }
						modes={ [
							{
								value: 'none',
								label: __( 'None', 'brigade-blocks-addons' ),
								css: 'none',
							},
							{ value: 'custom', label: custom },
						] }
					/>
					<ModeLength
						c={ c }
						prop="height"
						label={ __( 'Height', 'brigade-blocks-addons' ) }
						modes={ [
							{
								value: 'auto',
								label: __( 'Auto', 'brigade-blocks-addons' ),
								css: 'auto',
							},
							{
								value: 'screen',
								label: __(
									'Full viewport',
									'brigade-blocks-addons'
								),
								css: '100vh',
							},
							{ value: 'custom', label: custom },
						] }
					/>
					<Grid columns={ 2 }>
						<Unit
							c={ c }
							prop="minWidth"
							label={ __( 'Min width', 'brigade-blocks-addons' ) }
							min={ 0 }
						/>
						<Unit
							c={ c }
							prop="minHeight"
							label={ __(
								'Min height',
								'brigade-blocks-addons'
							) }
							min={ 0 }
						/>
						<Unit
							c={ c }
							prop="maxHeight"
							label={ __(
								'Max height',
								'brigade-blocks-addons'
							) }
							min={ 0 }
						/>
					</Grid>
				</>
			) }
			{ c.has( 'align' ) && (
				<>
					<Toggle
						label={ __(
							'Block alignment',
							'brigade-blocks-addons'
						) }
						value={ c.get( 'alignSelf' ) }
						options={ opts( [
							[ 'left', __( 'Left', 'brigade-blocks-addons' ) ],
							[
								'center',
								__( 'Center', 'brigade-blocks-addons' ),
							],
							[ 'right', __( 'Right', 'brigade-blocks-addons' ) ],
						] ) }
						onChange={ ( v ) => c.set( 'alignSelf', v ) }
					/>
					<p className="wpbb-sc-help">
						{ __(
							'Aligns the block within its parent when it has a width or max width.',
							'brigade-blocks-addons'
						) }
					</p>
				</>
			) }
			<PanelFooter
				onReset={ () =>
					c.reset( [
						'width',
						'height',
						'minWidth',
						'minHeight',
						'maxWidth',
						'maxHeight',
						'alignSelf',
						'contentWidth',
					] )
				}
			/>
		</PanelBody>
	);
}
