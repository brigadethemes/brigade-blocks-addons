/**
 * Container presets. Each one only sets ordinary attributes and style values, so
 * everything stays editable afterwards.
 */
import { __ } from '@wordpress/i18n';
import { SVG, Path, Rect } from '@wordpress/primitives';

const style = ( desktop, mobile ) => ( {
	t: {
		root: {
			normal: {
				desktop,
				...( mobile ? { mobile } : {} ),
			},
		},
	},
} );

// An equal-width column: grows from a zero basis so siblings share the row evenly.
const column = () => [
	'wpbb/container',
	{
		layoutType: 'flex',
		wpbbStyle: style( { flexGrow: 1, flexShrink: 1, flexBasis: '0%' } ),
	},
	[],
];

const icon = ( children ) => (
	<SVG viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
		{ children }
	</SVG>
);

const variations = [
	{
		name: 'vertical',
		title: __( 'Vertical', 'brigade-blocks-addons' ),
		description: __(
			'Blocks stacked in a column.',
			'brigade-blocks-addons'
		),
		icon: icon(
			<>
				<Rect x="10" y="8" width="28" height="8" rx="2" />
				<Rect x="10" y="20" width="28" height="8" rx="2" />
				<Rect x="10" y="32" width="28" height="8" rx="2" />
			</>
		),
		attributes: { layoutType: 'flex' },
		scope: [ 'block' ],
	},
	{
		name: 'horizontal',
		title: __( 'Horizontal', 'brigade-blocks-addons' ),
		description: __(
			'Blocks side by side in a row that wraps.',
			'brigade-blocks-addons'
		),
		icon: icon(
			<>
				<Rect x="6" y="16" width="10" height="16" rx="2" />
				<Rect x="19" y="16" width="10" height="16" rx="2" />
				<Rect x="32" y="16" width="10" height="16" rx="2" />
			</>
		),
		attributes: {
			layoutType: 'flex',
			wpbbStyle: style( {
				flexDirection: 'row',
				flexWrap: 'wrap',
				alignItems: 'center',
			} ),
		},
		scope: [ 'block' ],
	},
	{
		name: 'centered',
		title: __( 'Centered', 'brigade-blocks-addons' ),
		description: __(
			'Content centred horizontally and vertically.',
			'brigade-blocks-addons'
		),
		icon: icon(
			<>
				<Path
					d="M6 8h36v32H6z"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
				/>
				<Rect x="16" y="18" width="16" height="12" rx="2" />
			</>
		),
		attributes: {
			layoutType: 'flex',
			wpbbStyle: style( {
				alignItems: 'center',
				justifyContent: 'center',
				textAlign: 'center',
				minHeight: '320px',
			} ),
		},
		scope: [ 'block' ],
	},
	{
		name: 'two-columns',
		title: __( 'Two columns', 'brigade-blocks-addons' ),
		description: __(
			'Two equal columns (50 / 50), stacked on mobile.',
			'brigade-blocks-addons'
		),
		icon: icon(
			<>
				<Rect x="6" y="10" width="17" height="28" rx="2" />
				<Rect x="25" y="10" width="17" height="28" rx="2" />
			</>
		),
		attributes: {
			layoutType: 'flex',
			wpbbStyle: style(
				{ flexDirection: 'row' },
				{ flexDirection: 'column' }
			),
		},
		innerBlocks: [ column(), column() ],
		scope: [ 'block' ],
	},
	{
		name: 'three-columns',
		title: __( 'Three columns', 'brigade-blocks-addons' ),
		description: __(
			'Three equal columns (33 / 33 / 33), stacked on mobile.',
			'brigade-blocks-addons'
		),
		icon: icon(
			<>
				<Rect x="4" y="10" width="12" height="28" rx="2" />
				<Rect x="18" y="10" width="12" height="28" rx="2" />
				<Rect x="32" y="10" width="12" height="28" rx="2" />
			</>
		),
		attributes: {
			layoutType: 'flex',
			wpbbStyle: style(
				{ flexDirection: 'row' },
				{ flexDirection: 'column' }
			),
		},
		innerBlocks: [ column(), column(), column() ],
		scope: [ 'block' ],
	},
];

export default variations;
