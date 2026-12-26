/**
 * Differences between WordPress versions, in one place. Remove a helper once the
 * plugin requires the newer version.
 */
import * as blockEditor from '@wordpress/block-editor';

// WordPress 7.2 added getStyleForState() in the same release as the changes below.
const IS_7_2 = typeof blockEditor.getStyleForState === 'function';

/**
 * Starting inner blocks. WordPress 7.2 reads them from `template` in the block's
 * registerBlockType() settings and deprecates the prop; earlier versions only know
 * the prop. So every template goes in both places, and the prop through this helper.
 *
 * @param {Array} template Inner blocks template.
 * @return {Object} Options for useInnerBlocksProps().
 */
export const legacyTemplate = ( template ) => ( IS_7_2 ? {} : { template } );

/**
 * Hides the "Separate with commas" line of FormTokenField, whose prop was replaced
 * by `help` in WordPress 7.1.
 */
export const noTokenHelp = IS_7_2
	? { help: '' }
	: { __experimentalShowHowTo: false };
