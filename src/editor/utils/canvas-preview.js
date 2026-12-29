/**
 * Internal dependencies
 */
import { safeCssValue, safeOptionalCssValue } from '../../shared/css';
import { PREVIEW_BG_PARAM } from '../config/constants';

/**
 * CSS variables controlled by popup settings in the editor preview.
 */
export const canvasPreviewVariables = [
	'--blablablocks-popup-editor-width',
	'--blablablocks-popup-editor-height',
	'--blablablocks-popup-editor-align-x',
	'--blablablocks-popup-editor-align-y',
	'--blablablocks-popup-editor-overlay-background',
	'--blablablocks-popup-editor-overlay-backdrop',
	'--blablablocks-popup-editor-background',
	'--blablablocks-popup-editor-border',
	'--blablablocks-popup-editor-radius',
	'--blablablocks-popup-editor-box-shadow',
	'--blablablocks-popup-editor-margin',
	'--blablablocks-popup-editor-padding',
	'--blablablocks-popup-editor-close-display',
	'--blablablocks-popup-editor-close-size',
	'--blablablocks-popup-editor-close-color',
	'--blablablocks-popup-editor-close-background',
	'--blablablocks-popup-editor-duration',
];

const getFlexAlignment = ( value ) => {
	if ( 'left' === value || 'top' === value ) {
		return 'flex-start';
	}

	if ( 'right' === value || 'bottom' === value ) {
		return 'flex-end';
	}

	return 'center';
};

const getBorder = ( style ) => {
	if ( ! style.borderType || 'none' === style.borderType ) {
		return '0 solid transparent';
	}

	const width = safeCssValue( style.borderWidth, '1px' );
	const type = [ 'solid', 'dashed', 'dotted', 'double' ].includes(
		style.borderType
	)
		? style.borderType
		: 'solid';
	const color = safeCssValue( style.borderColor, '#dcdcde' );

	return `${ width } ${ type } ${ color }`;
};

/**
 * Convert popup settings into preview CSS custom properties.
 * @param {Object} settings Popup settings.
 */
export const getCanvasPreviewVariables = ( settings ) => {
	const layout = settings.layout || {};
	const style = settings.style || {};
	const width = safeCssValue( layout.width, '640px' );
	const closeSize = `${ Math.max( 12, Number( style.closeSize || 28 ) ) }px`;

	return {
		'--blablablocks-popup-editor-width': width,
		'--blablablocks-popup-editor-height': safeCssValue(
			layout.height,
			'auto'
		),
		'--blablablocks-popup-editor-align-x': getFlexAlignment(
			layout.horizontal
		),
		'--blablablocks-popup-editor-align-y': getFlexAlignment(
			layout.vertical
		),
		'--blablablocks-popup-editor-overlay-background': layout.overlay
			? safeCssValue( style.overlayBackground, 'rgba(0,0,0,.55)' )
			: '#f0f0f0',
		'--blablablocks-popup-editor-overlay-backdrop': layout.overlay
			? safeCssValue( style.overlayBackground, 'rgba(0,0,0,.55)' )
			: 'transparent',
		'--blablablocks-popup-editor-background': safeCssValue(
			style.popupBackground,
			'#ffffff'
		),
		'--blablablocks-popup-editor-border': getBorder( style ),
		'--blablablocks-popup-editor-radius': safeOptionalCssValue(
			style.borderRadius,
			'8px'
		),
		'--blablablocks-popup-editor-box-shadow': style.boxShadow
			? safeCssValue( style.boxShadow, 'none' )
			: 'none',
		'--blablablocks-popup-editor-margin': safeOptionalCssValue(
			style.margin,
			'24px'
		),
		'--blablablocks-popup-editor-padding': safeOptionalCssValue(
			style.padding,
			'32px'
		),
		'--blablablocks-popup-editor-close-display': layout.closeButton
			? 'flex'
			: 'none',
		'--blablablocks-popup-editor-close-size': closeSize,
		'--blablablocks-popup-editor-close-color': safeCssValue(
			style.closeColor,
			'#1e1e1e'
		),
		'--blablablocks-popup-editor-close-background': safeCssValue(
			style.closeBackground,
			'transparent'
		),
		'--blablablocks-popup-editor-duration': `${ Number(
			layout.animationDuration ?? 0.3
		) }s`,
	};
};

/**
 * Append the preview backdrop query parameter to a site URL.
 *
 * @param {string} rawUrl Site URL to preview.
 * @return {string} URL tagged so popups do not render inside the iframe.
 */
export const buildPreviewUrl = ( rawUrl ) => {
	if ( ! rawUrl ) {
		return '';
	}

	try {
		const url = new URL( rawUrl, window.location.origin );
		url.searchParams.set( PREVIEW_BG_PARAM, '1' );
		return url.toString();
	} catch {
		return '';
	}
};

/**
 * Read a persisted boolean preference from localStorage.
 *
 * @param {string}  key      Storage key.
 * @param {boolean} fallback Default value when unavailable.
 * @return {boolean} Stored preference or fallback.
 */
export const readStoredBoolean = ( key, fallback ) => {
	try {
		const value = window.localStorage.getItem( key );
		return value === null ? fallback : value === 'true';
	} catch {
		return fallback;
	}
};

/**
 * Read a persisted string preference from localStorage.
 *
 * @param {string} key      Storage key.
 * @param {string} fallback Default value when unavailable.
 * @return {string} Stored preference or fallback.
 */
export const readStoredString = ( key, fallback ) => {
	try {
		return window.localStorage.getItem( key ) || fallback;
	} catch {
		return fallback;
	}
};

/**
 * Persist a preference value in localStorage without failing in restricted browsers.
 *
 * @param {string} key   Storage key.
 * @param {string} value Value to store.
 */
export const writeStoredValue = ( key, value ) => {
	try {
		window.localStorage.setItem( key, value );
	} catch {
		// Ignore storage errors (e.g. privacy mode).
	}
};
