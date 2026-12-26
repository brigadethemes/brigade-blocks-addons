import { __ } from '@wordpress/i18n';
import { registerBlockType } from '@wordpress/blocks';
import {
	useBlockProps,
	InspectorControls,
	BlockControls,
	AlignmentControl,
} from '@wordpress/block-editor';
import {
	PanelBody,
	TextControl,
	ToggleControl,
	Disabled,
} from '@wordpress/components';
import ServerSideRender from '@wordpress/server-side-render';
import metadata from './block.json';
import { blockIcon } from '../../../shared/icons';
import Segmented from '../../../shared/segmented';
import './style.scss';

const SEPARATORS = {
	chevron: '›',
	slash: '/',
	arrow: '→',
	pipe: '|',
	dot: '·',
};

// Shown where there is no page to describe (e.g. a template in the Site Editor): the
// real trail follows whatever page the visitor is on.
function Sample( { attributes: a } ) {
	const crumbs = [
		a.showHome && ( a.homeLabel || __( 'Home', 'brigade-blocks-addons' ) ),
		__( 'Category', 'brigade-blocks-addons' ),
		a.showCurrent && __( 'Current page', 'brigade-blocks-addons' ),
	].filter( Boolean );
	return (
		<nav className={ `wpbb-breadcrumbs is-justify-${ a.justify }` }>
			<ol className="wpbb-breadcrumbs__list">
				{ crumbs.map( ( label, i ) => (
					<li className="wpbb-breadcrumbs__item" key={ i }>
						{ i === crumbs.length - 1 && a.showCurrent ? (
							<span className="wpbb-breadcrumbs__current">
								{ label }
							</span>
						) : (
							<span className="wpbb-breadcrumbs__link">
								{ label }
							</span>
						) }
						{ i < crumbs.length - 1 && (
							<span
								className="wpbb-breadcrumbs__sep"
								aria-hidden="true"
							>
								{ SEPARATORS[ a.separator ] }
							</span>
						) }
					</li>
				) ) }
			</ol>
		</nav>
	);
}

function Edit( { attributes: a, setAttributes, context } ) {
	const set = ( key ) => ( value ) => setAttributes( { [ key ]: value } );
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
				<PanelBody
					title={ __( 'Breadcrumbs', 'brigade-blocks-addons' ) }
				>
					<Segmented
						label={ __( 'Separator', 'brigade-blocks-addons' ) }
						value={ a.separator }
						options={ Object.entries( SEPARATORS ).map(
							( [ value, label ] ) => ( { value, label } )
						) }
						onChange={ set( 'separator' ) }
					/>
					<ToggleControl
						label={ __( 'Show Home', 'brigade-blocks-addons' ) }
						checked={ a.showHome }
						onChange={ set( 'showHome' ) }
						__nextHasNoMarginBottom
					/>
					{ a.showHome && (
						<>
							<TextControl
								label={ __(
									'Home label',
									'brigade-blocks-addons'
								) }
								value={ a.homeLabel }
								placeholder={ __(
									'Home',
									'brigade-blocks-addons'
								) }
								onChange={ set( 'homeLabel' ) }
								__nextHasNoMarginBottom
								__next40pxDefaultSize
							/>
							<ToggleControl
								label={ __(
									'Home as an icon',
									'brigade-blocks-addons'
								) }
								help={ __(
									'The label is still read by screen readers.',
									'brigade-blocks-addons'
								) }
								checked={ a.homeIcon }
								onChange={ set( 'homeIcon' ) }
								__nextHasNoMarginBottom
							/>
						</>
					) }
					<ToggleControl
						label={ __(
							'Show current page',
							'brigade-blocks-addons'
						) }
						checked={ a.showCurrent }
						onChange={ set( 'showCurrent' ) }
						__nextHasNoMarginBottom
					/>
					<ToggleControl
						label={ __(
							'Structured data for search engines',
							'brigade-blocks-addons'
						) }
						help={ __(
							'Adds BreadcrumbList data so search results can show the path. Turn off if an SEO plugin already adds breadcrumb data.',
							'brigade-blocks-addons'
						) }
						checked={ a.schema }
						onChange={ set( 'schema' ) }
						__nextHasNoMarginBottom
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...useBlockProps() }>
				<Disabled>
					{ context.postId ? (
						<ServerSideRender
							block="wpbb/breadcrumbs"
							attributes={ a }
							urlQueryArgs={ { post_id: context.postId } }
							skipBlockSupportAttributes
							EmptyResponsePlaceholder={ () => (
								<Sample attributes={ a } />
							) }
						/>
					) : (
						<Sample attributes={ a } />
					) }
				</Disabled>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	icon: blockIcon( 'chevron-right' ),
	edit: Edit,
	save: () => null,
} );
