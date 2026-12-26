import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	TextControl,
	RangeControl,
	ToggleControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import './style.scss';

// One empty list for every render, so a component is not redrawn while data loads.
const NONE = [];

function Edit( { attributes: a, setAttributes, context } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
	const authors = useSelect(
		( select ) =>
			select( coreStore ).getUsers( {
				who: 'authors',
				per_page: 100,
				_fields: 'id,name',
			} ) || NONE,
		[]
	);

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Author', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Show', 'brigade-blocks-addons' ) }
						value={ a.source }
						options={ [
							{
								value: 'current',
								label: __(
									'Post author',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'user',
								label: __(
									'Choose author',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ set( 'source' ) }
					/>
					{ a.source === 'user' && (
						<SelectControl
							label={ __( 'Author', 'brigade-blocks-addons' ) }
							value={ String( a.userId ) }
							options={ [
								{
									label: __(
										'— Select —',
										'brigade-blocks-addons'
									),
									value: '0',
								},
								...authors.map( ( u ) => ( {
									label: u.name,
									value: String( u.id ),
								} ) ),
							] }
							onChange={ ( v ) =>
								setAttributes( {
									userId: parseInt( v, 10 ) || 0,
								} )
							}
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
					<TextControl
						label={ __( 'Label', 'brigade-blocks-addons' ) }
						value={ a.label }
						onChange={ set( 'label' ) }
						help={ __(
							'Small line above the name, e.g. "Written by". Leave empty to hide.',
							'brigade-blocks-addons'
						) }
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
				</PanelBody>
				<PanelBody title={ __( 'Style', 'brigade-blocks-addons' ) }>
					<Segmented
						label={ __( 'Layout', 'brigade-blocks-addons' ) }
						value={ a.layout }
						options={ [
							{
								value: 'horizontal',
								label: __(
									'Side by side',
									'brigade-blocks-addons'
								),
							},
							{
								value: 'vertical',
								label: __(
									'Centered',
									'brigade-blocks-addons'
								),
							},
						] }
						onChange={ set( 'layout' ) }
					/>
					<Segmented
						label={ __( 'Box', 'brigade-blocks-addons' ) }
						value={ a.boxStyle }
						options={ [
							{
								value: 'tint',
								label: __( 'Tint', 'brigade-blocks-addons' ),
							},
							{
								value: 'card',
								label: __( 'Card', 'brigade-blocks-addons' ),
							},
							{
								value: 'plain',
								label: __( 'Plain', 'brigade-blocks-addons' ),
							},
						] }
						onChange={ set( 'boxStyle' ) }
					/>
					<RangeControl
						label={ __(
							'Avatar size (px)',
							'brigade-blocks-addons'
						) }
						value={ a.avatarSize }
						min={ 48 }
						max={ 160 }
						step={ 4 }
						onChange={ ( v ) =>
							setAttributes( { avatarSize: v || 88 } )
						}
						__nextHasNoMarginBottom
						__next40pxDefaultSize
					/>
					<ToggleControl
						label={ __( 'Biography', 'brigade-blocks-addons' ) }
						checked={ a.showBio }
						onChange={ set( 'showBio' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __( 'Website link', 'brigade-blocks-addons' ) }
						checked={ a.showWebsite }
						onChange={ set( 'showWebsite' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'"All posts" link',
							'brigade-blocks-addons'
						) }
						checked={ a.showPostsLink }
						onChange={ set( 'showPostsLink' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showPostsLink && (
						<TextControl
							label={ __( 'Link text', 'brigade-blocks-addons' ) }
							value={ a.postsLinkText }
							placeholder={ __(
								'View all posts',
								'brigade-blocks-addons'
							) }
							onChange={ set( 'postsLinkText' ) }
							__nextHasNoMarginBottom
							__next40pxDefaultSize
						/>
					) }
				</PanelBody>
			</InspectorControls>
			<div { ...useBlockProps() }>
				<Disabled>
					<ServerSideRender
						block="wpbb/author-box"
						attributes={ a }
						urlQueryArgs={
							context.postId
								? { post_id: context.postId }
								: undefined
						}
						skipBlockSupportAttributes
					/>
				</Disabled>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'user' ),
	edit: Edit,
	save: () => null,
} );
