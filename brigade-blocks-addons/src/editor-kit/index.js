/**
 * Editor kit — Brigade Blocks' shared inspector components, published for
 * extensions such as Brigade Blocks Addons Pro as `window.wpbb.editor`.
 *
 * Script handle: `wpbb-editor-kit`. Extensions import from `@wpbb/editor` and map
 * it to this global with their build's dependency extraction, so they never ship
 * a copy of these components. Removing or renaming an export is a breaking change
 * to the extension API (WPBB_API_VERSION).
 */
import BadgeControls, { Badge, BADGE_STYLES } from '../shared/badge-controls';
import CarouselPanel from '../shared/carousel-panel';
import CheckboxGroup from '../shared/checkbox-group';
import { Icon, IconPicker, blockIcon, ICONS } from '../shared/icons';
import LinkSettings from '../shared/link-settings';
import {
	ASPECT_RATIOS,
	ImageSizeControl,
	mediaAttributes,
	mediaUrl,
} from '../shared/media';
import { createPresets } from '../shared/presets';
import Repeater from '../shared/repeater';
import Segmented from '../shared/segmented';
import TermsControl from '../shared/terms-control';

window.wpbb = window.wpbb || {};
window.wpbb.editor = {
	ASPECT_RATIOS,
	BADGE_STYLES,
	Badge,
	BadgeControls,
	CarouselPanel,
	CheckboxGroup,
	ICONS,
	Icon,
	IconPicker,
	ImageSizeControl,
	LinkSettings,
	Repeater,
	Segmented,
	TermsControl,
	blockIcon,
	createPresets,
	mediaAttributes,
	mediaUrl,
};
