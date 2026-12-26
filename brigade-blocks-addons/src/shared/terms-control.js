/**
 * Pick terms of one taxonomy by name; stores term IDs.
 */
import { __, sprintf } from '@wordpress/i18n';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { FormTokenField } from '@wordpress/components';
import { noTokenHelp } from './compat';

// One empty list for every render, so a component is not redrawn while data loads.
const NONE = [];

/**
 * @param {Object}   props
 * @param {Object}   props.taxonomy Taxonomy entity (slug, name, rest_base).
 * @param {number[]} props.value    Selected term IDs.
 * @param {Function} props.onChange Receives term IDs.
 */
export default function TermsControl( { taxonomy, value, onChange } ) {
	const terms = useSelect(
		( select ) =>
			select( coreStore ).getEntityRecords( 'taxonomy', taxonomy.slug, {
				per_page: 100,
				_fields: 'id,name',
				context: 'view',
			} ) || NONE,
		[ taxonomy.slug ]
	);

	const byId = new Map( terms.map( ( t ) => [ t.id, t.name ] ) );
	const byName = new Map(
		terms.map( ( t ) => [ t.name.toLowerCase(), t.id ] )
	);

	return (
		<FormTokenField
			label={ taxonomy.name }
			value={ value.map( ( id ) => byId.get( id ) || String( id ) ) }
			suggestions={ terms.map( ( t ) => t.name ) }
			onChange={ ( tokens ) =>
				onChange(
					tokens
						.map(
							( token ) =>
								byName.get( String( token ).toLowerCase() ) ||
								parseInt( token, 10 )
						)
						.filter( Boolean )
				)
			}
			__experimentalExpandOnFocus
			{ ...noTokenHelp }
			placeholder={ sprintf(
				/* translators: %s: taxonomy name, e.g. Categories */
				__( 'Any %s', 'brigade-blocks-addons' ),
				taxonomy.name.toLowerCase()
			) }
			__nextHasNoMarginBottom
			__next40pxDefaultSize
		/>
	);
}
