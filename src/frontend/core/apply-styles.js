/**
 * Internal dependencies
 */
import {
	CSS_DURATION_VAR,
	SELECTOR_CLOSE_BUTTON,
	SELECTOR_DIALOG,
	SELECTOR_OVERLAY,
} from '../config/constants';
import { normalizeAnimationDuration } from '../../shared/animation';
import {
	CSS_BOX_SIDES,
	hasFlatBorderValue,
	hasSplitBorderValue,
} from '../../shared/border';
import { resolveCssValue, resolveOptionalCssValue } from '../../shared/css';

const applyBorderSide = ( dialog, side, border ) => {
	const property = side.charAt( 0 ).toUpperCase() + side.slice( 1 );

	dialog.style[ `border${ property }Style` ] = border?.style || 'solid';
	dialog.style[ `border${ property }Color` ] = border?.color || '#dcdcde';
	dialog.style[ `border${ property }Width` ] = resolveCssValue(
		border?.width || '1px'
	);
};

const applyBorderStyles = ( dialog, style ) => {
	const border = style.border || {};

	CSS_BOX_SIDES.forEach( ( side ) => {
		const property = side.charAt( 0 ).toUpperCase() + side.slice( 1 );
		dialog.style[ `border${ property }Style` ] = '';
		dialog.style[ `border${ property }Color` ] = '';
		dialog.style[ `border${ property }Width` ] = '';
	} );

	if ( hasSplitBorderValue( border ) ) {
		dialog.style.borderStyle = 'none';
		dialog.style.borderColor = '';
		dialog.style.borderWidth = '';
		CSS_BOX_SIDES.forEach( ( side ) => {
			if ( hasFlatBorderValue( border[ side ] ) ) {
				applyBorderSide( dialog, side, border[ side ] );
			}
		} );
		return;
	}

	if ( hasFlatBorderValue( border ) ) {
		dialog.style.borderStyle = border.style || 'solid';
		dialog.style.borderColor = border.color || '#dcdcde';
		dialog.style.borderWidth = resolveCssValue( border.width || '1px' );
		return;
	}

	dialog.style.borderStyle = style.borderType || 'none';
	dialog.style.borderColor = style.borderColor || '#dcdcde';
	dialog.style.borderWidth =
		style.borderType === 'none'
			? '0'
			: resolveCssValue( style.borderWidth || '1px' );
};

/**
 * Apply saved layout and style settings to a rendered popup node.
 *
 * @param {Object} popup Parsed popup runtime record.
 * @return {void}
 */
export const applyInlineStyles = ( popup ) => {
	const { node, settings } = popup;
	const layout = settings.layout || {};
	const style = settings.style || {};
	const dialog = node.querySelector( SELECTOR_DIALOG );
	const overlay = node.querySelector( SELECTOR_OVERLAY );
	const close = node.querySelector( SELECTOR_CLOSE_BUTTON );

	node.dataset.horizontal = layout.horizontal || 'center';
	node.dataset.vertical = layout.vertical || 'center';
	node.dataset.entranceAnimation = layout.entranceAnimation || 'fade';
	node.dataset.exitAnimation = layout.exitAnimation || 'fade';
	node.dataset.overlay = layout.overlay ? 'true' : 'false';

	node.style.setProperty(
		CSS_DURATION_VAR,
		`${ normalizeAnimationDuration( layout.animationDuration ) }s`
	);

	node.style.padding = resolveOptionalCssValue( style.margin, '24px' );

	if ( dialog ) {
		dialog.style.width = layout.width || '640px';
		dialog.style.height = layout.height || 'auto';
		dialog.style.background = style.popupBackground || '#fff';
		applyBorderStyles( dialog, style );
		dialog.style.borderRadius = resolveOptionalCssValue(
			style.borderRadius,
			'8px'
		);
		dialog.style.boxShadow = style.boxShadow || 'none';
		dialog.style.margin = '0';
		dialog.style.padding = resolveOptionalCssValue( style.padding, '32px' );
	}

	if ( overlay ) {
		overlay.style.display = layout.overlay ? 'block' : 'none';
		overlay.style.background =
			style.overlayBackground || 'rgba(0,0,0,0.55)';
	}

	if ( close ) {
		const closeSize = Math.max( 32, Number( style.closeSize || 32 ) );
		close.style.color = style.closeColor || '#1e1e1e';
		close.style.background = style.closeBackground || 'transparent';
		close.style.width = `${ closeSize }px`;
		close.style.height = `${ closeSize }px`;

		close.hidden = ! layout.closeButton;
	}
};
