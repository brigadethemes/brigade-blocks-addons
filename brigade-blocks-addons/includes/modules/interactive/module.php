<?php
/**
 * Interactive module — server bootstrap. Loaded only while the module is active.
 *
 * Parent/child blocks (Accordion → items, Tabs → tabs, Toggle → panels) need a unique
 * instance ID and each child's position to wire up names and ARIA relationships. Both are
 * derived at render time and passed down through block context as `wpbb/parentId`,
 * `wpbb/index` and `wpbb/count`, so nothing is stored in post content and a duplicated
 * block can never carry a colliding ID.
 *
 * @package WPBB
 */

namespace WPBB\Modules\Interactive;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Parent block => child block pairs that receive instance context.
 *
 * @return array<string, string>
 */
function pairs() {
	return array(
		'wpbb/accordion' => 'wpbb/accordion-item',
		'wpbb/tabs'      => 'wpbb/tab',
		'wpbb/toggle'    => 'wpbb/toggle-panel',
	);
}

/**
 * Per-request state for parent instances, keyed by object identity.
 *
 * SplObjectStorage holds a reference to each block, so its identity is never recycled
 * (plain spl_object_id() values are reused once a block object is freed, which would
 * hand a later block the ID of an earlier one).
 *
 * @return \SplObjectStorage
 */
function registry() {
	static $registry = null;
	if ( null === $registry ) {
		$registry = new \SplObjectStorage();
	}
	return $registry;
}

/**
 * Stable unique ID for a parent block instance during this request.
 * Parent render templates call this to get the same ID their children received.
 *
 * @param \WP_Block $block Parent block instance.
 * @return string
 */
function instance_id( \WP_Block $block ) {
	$registry = registry();
	if ( ! $registry->contains( $block ) ) {
		$registry[ $block ] = array(
			'id'   => wp_unique_id( 'wpbb-' . sanitize_key( str_replace( 'wpbb/', '', $block->name ) ) . '-' ),
			'next' => 0,
		);
	}
	$state = $registry[ $block ];
	return $state['id'];
}

/**
 * Position of the next child of a parent instance. Wraps at the sibling count, so a
 * parent rendered twice in one request numbers its children the same way both times.
 *
 * @param \WP_Block $block Parent block instance.
 * @param int       $count Number of children.
 * @return int
 */
function next_index( \WP_Block $block, $count ) {
	instance_id( $block ); // Ensure the entry exists.
	$registry           = registry();
	$state              = $registry[ $block ];
	$current            = $state['next'];
	$state['next']      = $current + 1;
	$registry[ $block ] = $state;
	return $count > 0 ? $current % $count : 0;
}

/**
 * Inject `wpbb/parentId`, `wpbb/index` and `wpbb/count` (number of siblings) into child blocks.
 *
 * @param array          $context      Context passed to the block.
 * @param array          $parsed_block The block being rendered.
 * @param \WP_Block|null $parent_block Its parent.
 * @return array
 */
function child_context( $context, $parsed_block, $parent_block = null ) {
	if ( ! $parent_block instanceof \WP_Block ) {
		return $context;
	}
	$pairs = pairs();
	if ( ! isset( $pairs[ $parent_block->name ] ) || $pairs[ $parent_block->name ] !== $parsed_block['blockName'] ) {
		return $context;
	}

	$count = count( $parent_block->parsed_block['innerBlocks'] );

	$context['wpbb/parentId'] = instance_id( $parent_block );
	$context['wpbb/index']    = next_index( $parent_block, $count );
	$context['wpbb/count']    = $count;

	return $context;
}
add_filter( 'render_block_context', __NAMESPACE__ . '\\child_context', 10, 3 );

/**
 * DOM ID of a tab/toggle panel: the block's own anchor when set, else a generated one.
 *
 * @param string $parent_id Parent instance ID.
 * @param int    $index     Child position.
 * @param array  $attrs     Child attributes.
 * @return string
 */
function panel_id( $parent_id, $index, array $attrs ) {
	return ! empty( $attrs['anchor'] ) ? sanitize_html_class( $attrs['anchor'] ) : $parent_id . '-panel-' . (int) $index;
}
