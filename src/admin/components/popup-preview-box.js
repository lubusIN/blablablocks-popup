/**
 * Internal dependencies
 */
import { getFlexAlignment } from '../../shared/css';

/**
 * Shared mini popup layout preview used by DataViews thumbnails and Quick Edit.
 *
 * @param {Object} props           Component properties.
 * @param {Object} props.popup     Popup record.
 * @param {string} props.className Wrapper class name.
 * @param {string} props.boxClass  Inner box class name.
 * @param {Object} [props.rest]    Additional wrapper attributes.
 */
export function PopupPreviewBox( { popup, className, boxClass, ...rest } ) {
	const layout = popup?.settings?.layout || {};
	const style = popup?.settings?.style || {};
	const hasOverlay = !! layout.overlay;
	const isFullWidth = layout.width === '100%';

	return (
		<div
			className={ className }
			style={ {
				background: hasOverlay
					? style.overlayBackground || 'rgba(0,0,0,0.08)'
					: '#f6f7f7',
				justifyContent: getFlexAlignment( layout.horizontal ),
				alignItems: getFlexAlignment( layout.vertical ),
			} }
			{ ...rest }
		>
			<span
				className={ `${ boxClass }${ isFullWidth ? ' is-bar' : '' }` }
				style={ {
					background: style.popupBackground || '#fff',
				} }
			/>
		</div>
	);
}
