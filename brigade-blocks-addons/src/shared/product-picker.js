/**
 * Pick WooCommerce products by name (searching as you type); stores product IDs.
 */
import { __ } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { FormTokenField } from '@wordpress/components';

// One empty list for every render, so a component is not redrawn while data loads.
const NONE = [];

/**
 * @param {Object}   props
 * @param {string}   props.label    Field label.
 * @param {number[]} props.value    Selected product IDs.
 * @param {Function} props.onChange Receives product IDs.
 * @param {number}   props.max      Maximum number of products (1 for a single pick).
 */
export default function ProductPicker( { label, value, onChange, max } ) {
	const [ search, setSearch ] = useState( '' );
	const { found, selected } = useSelect(
		( select ) => {
			const core = select( coreStore );
			const query = {
				per_page: 20,
				_fields: 'id,title',
				status: 'publish',
			};
			return {
				found:
					core.getEntityRecords( 'postType', 'product', {
						...query,
						search,
					} ) || NONE,
				selected: value.length
					? core.getEntityRecords( 'postType', 'product', {
							...query,
							include: value,
					  } ) || NONE
					: NONE,
			};
		},
		[ search, value ]
	);

	const titleOf = ( p ) => p.title?.rendered || `#${ p.id }`;
	const known = new Map(
		[ ...found, ...selected ].map( ( p ) => [ p.id, titleOf( p ) ] )
	);
	// Token labels include the ID so products with the same name stay distinct.
	const token = ( id ) => `${ known.get( id ) || '' } (#${ id })`;
	const idOf = ( text ) => {
		const m = String( text ).match( /\(#(\d+)\)$/ );
		if ( m ) {
			return Number( m[ 1 ] );
		}
		const hit = [ ...known ].find(
			( [ , name ] ) =>
				name.toLowerCase() === String( text ).toLowerCase()
		);
		return hit ? hit[ 0 ] : 0;
	};

	return (
		<FormTokenField
			label={ label }
			value={ value.map( token ) }
			suggestions={ found.map( ( p ) => token( p.id ) ) }
			onInputChange={ setSearch }
			maxLength={ max }
			placeholder={ __(
				'Type to search products',
				'brigade-blocks-addons'
			) }
			onChange={ ( tokens ) =>
				onChange(
					[
						...new Set( tokens.map( idOf ).filter( Boolean ) ),
					].slice( 0, max || 100 )
				)
			}
			__experimentalExpandOnFocus
			__next40pxDefaultSize
			__nextHasNoMarginBottom
		/>
	);
}
