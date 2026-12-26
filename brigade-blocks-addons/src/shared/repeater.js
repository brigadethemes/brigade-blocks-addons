/**
 * Repeater: edit a list of items in the inspector — each item collapsible, with
 * move up / move down / remove, and an "Add" button.
 */
import { __, sprintf } from '@wordpress/i18n';
import { useState } from '@wordpress/element';
import { Button } from '@wordpress/components';

/**
 * @param {Object}   props
 * @param {Object[]} props.items      Items.
 * @param {Function} props.onChange   Receives the new items.
 * @param {Function} props.newItem    Returns a new item.
 * @param {Function} props.itemLabel  (item, index) → heading text.
 * @param {Function} props.renderItem (item, update) → fields; update( patch ).
 * @param {number}   [props.max]      Maximum number of items.
 * @param {string}   props.addLabel   "Add" button text.
 */
export default function Repeater( {
	items,
	onChange,
	newItem,
	itemLabel,
	renderItem,
	max = 24,
	addLabel,
} ) {
	const [ open, setOpen ] = useState( 0 );

	const update = ( index ) => ( patch ) =>
		onChange(
			items.map( ( item, i ) =>
				i === index ? { ...item, ...patch } : item
			)
		);
	const move = ( index, by ) => {
		const next = [ ...items ];
		const [ item ] = next.splice( index, 1 );
		next.splice( index + by, 0, item );
		onChange( next );
		setOpen( index + by );
	};
	const remove = ( index ) => {
		onChange( items.filter( ( _, i ) => i !== index ) );
		setOpen( -1 );
	};

	return (
		<div className="wpbb-repeater">
			{ items.map( ( item, index ) => {
				const label = itemLabel( item, index );
				const isOpen = open === index;
				return (
					<div className="wpbb-repeater__item" key={ index }>
						<div className="wpbb-repeater__head">
							<Button
								className="wpbb-repeater__toggle"
								aria-expanded={ isOpen }
								onClick={ () => setOpen( isOpen ? -1 : index ) }
							>
								{ label }
							</Button>
							<Button
								size="small"
								icon="arrow-up-alt2"
								disabled={ index === 0 }
								label={ sprintf(
									/* translators: %s: item name */
									__( 'Move %s up', 'brigade-blocks-addons' ),
									label
								) }
								onClick={ () => move( index, -1 ) }
							/>
							<Button
								size="small"
								icon="arrow-down-alt2"
								disabled={ index === items.length - 1 }
								label={ sprintf(
									/* translators: %s: item name */
									__(
										'Move %s down',
										'brigade-blocks-addons'
									),
									label
								) }
								onClick={ () => move( index, 1 ) }
							/>
							<Button
								size="small"
								icon="trash"
								isDestructive
								disabled={ items.length <= 1 }
								label={ sprintf(
									/* translators: %s: item name */
									__( 'Remove %s', 'brigade-blocks-addons' ),
									label
								) }
								onClick={ () => remove( index ) }
							/>
						</div>
						{ isOpen && (
							<div className="wpbb-repeater__body">
								{ renderItem( item, update( index ) ) }
							</div>
						) }
					</div>
				);
			} ) }
			<Button
				variant="secondary"
				disabled={ items.length >= max }
				onClick={ () => {
					onChange( [ ...items, newItem() ] );
					setOpen( items.length );
				} }
				__next40pxDefaultSize
			>
				{ addLabel }
			</Button>
		</div>
	);
}
