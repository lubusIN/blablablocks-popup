/**
 * WordPress dependencies
 */
import { useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { config, metaKey } from '../config/wordpress';
import { mergeSettings } from '../utils/settings';
import {
	buildPreviewUrl,
	canvasPreviewVariables,
	getCanvasPreviewVariables,
} from '../utils/canvas-preview';
import { normalizeAnimationDuration } from '../../shared/animation';

const canvasClassName = 'blablablocks-popup-editor-canvas';
const livePreviewCanvasClassName =
	'blablablocks-popup-editor-canvas--live-preview';
const livePreviewContainerClassName = 'blablablocks-popup-editor-live-preview';
const livePreviewFrameClassName =
	'blablablocks-popup-editor-live-preview__frame';
const livePreviewOverlayClassName =
	'blablablocks-popup-editor-live-preview__overlay';
const animatingCanvasClassName = 'blablablocks-popup-editor-canvas--animating';

const getEditorCanvases = ( document ) => {
	const canvases = [];

	if ( document.body?.classList.contains( 'editor-styles-wrapper' ) ) {
		canvases.push( document.body );
	}

	document
		.querySelectorAll( '.editor-styles-wrapper' )
		.forEach( ( element ) => {
			if ( ! canvases.includes( element ) ) {
				canvases.push( element );
			}
		} );

	return canvases;
};

const getEditorDocuments = () => {
	const documents = [ window.document ];
	const iframes = window.document.querySelectorAll( 'iframe' );

	iframes.forEach( ( iframe ) => {
		if ( iframe.contentDocument ) {
			documents.push( iframe.contentDocument );
		}
	} );

	return documents;
};

const applyPreviewVariables = ( canvas, variables, settings ) => {
	canvas.classList.add( canvasClassName );
	canvas.dataset.popupEntranceAnimation =
		settings.layout?.entranceAnimation || 'fade';

	Object.entries( variables ).forEach( ( [ property, value ] ) => {
		canvas.style.setProperty( property, value );
	} );
};

const clearPreviewVariables = ( canvas ) => {
	canvas.classList.remove( canvasClassName );
	canvas.classList.remove( livePreviewCanvasClassName );
	canvas.classList.remove( animatingCanvasClassName );
	delete canvas.dataset.popupEntranceAnimation;

	canvas.querySelector( `.${ livePreviewContainerClassName }` )?.remove();

	canvasPreviewVariables.forEach( ( property ) => {
		canvas.style.removeProperty( property );
	} );
};

const syncLivePreviewBackdrop = ( canvas, enabled, url ) => {
	const existing = canvas.querySelector(
		`.${ livePreviewContainerClassName }`
	);

	if ( ! enabled || ! url ) {
		canvas.classList.remove( livePreviewCanvasClassName );
		existing?.remove();
		return;
	}

	canvas.classList.add( livePreviewCanvasClassName );

	if ( existing ) {
		const frame = existing.querySelector(
			`.${ livePreviewFrameClassName }`
		);
		if ( frame && frame.getAttribute( 'src' ) !== url ) {
			frame.setAttribute( 'src', url );
		}
		return;
	}

	const ownerDocument = canvas.ownerDocument;
	const container = ownerDocument.createElement( 'div' );
	container.className = livePreviewContainerClassName;
	container.setAttribute( 'aria-hidden', 'true' );

	const frame = ownerDocument.createElement( 'iframe' );
	frame.className = livePreviewFrameClassName;
	frame.setAttribute( 'src', url );
	frame.setAttribute( 'title', 'Live site preview' );
	frame.setAttribute( 'tabindex', '-1' );
	frame.setAttribute( 'aria-hidden', 'true' );

	const overlay = ownerDocument.createElement( 'div' );
	overlay.className = livePreviewOverlayClassName;

	container.appendChild( frame );
	container.appendChild( overlay );
	canvas.prepend( container );
};

const replayPreviewAnimation = ( canvas, settings ) => {
	const duration =
		normalizeAnimationDuration( settings.layout?.animationDuration ) * 1000;

	canvas.classList.remove( animatingCanvasClassName );
	void canvas.offsetHeight; // Force a style flush so changing controls can replay the preview.
	canvas.classList.add( animatingCanvasClassName );

	window.setTimeout(
		() => {
			canvas.classList.remove( animatingCanvasClassName );
		},
		Math.max( 120, duration + 100 )
	);
};

/**
 * Keeps the block editor canvas visually aligned with the popup settings.
 *
 * @param {Object}  props            Component properties.
 * @param {boolean} props.enabled    Whether the live background preview is shown.
 * @param {string}  props.previewUrl URL to load in the background preview iframe.
 */
export function CanvasPreview( { enabled, previewUrl } ) {
	const lastAnimationSignature = useRef( '' );
	const postType = useSelect(
		( select ) => select( 'core/editor' ).getCurrentPostType(),
		[]
	);
	const meta = useSelect(
		( select ) =>
			select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {},
		[]
	);

	useEffect( () => {
		if ( postType !== config.postType ) {
			return undefined;
		}

		const settings = mergeSettings( meta[ metaKey ] );
		const variables = getCanvasPreviewVariables( settings );
		const taggedPreviewUrl = enabled ? buildPreviewUrl( previewUrl ) : '';
		const animationSignature = [
			settings.layout?.entranceAnimation || 'fade',
			normalizeAnimationDuration( settings.layout?.animationDuration ),
		].join( ':' );
		const shouldReplayAnimation =
			animationSignature !== lastAnimationSignature.current;
		let hasReplayedAnimation = false;

		lastAnimationSignature.current = animationSignature;

		const syncPreview = () => {
			getEditorDocuments()
				.flatMap( getEditorCanvases )
				.forEach( ( canvas ) => {
					applyPreviewVariables( canvas, variables, settings );
					syncLivePreviewBackdrop(
						canvas,
						enabled,
						taggedPreviewUrl
					);

					if ( shouldReplayAnimation && ! hasReplayedAnimation ) {
						replayPreviewAnimation( canvas, settings );
					}
				} );

			hasReplayedAnimation =
				hasReplayedAnimation || shouldReplayAnimation;
		};

		syncPreview();

		let rafId = null;
		const scheduleSync = () => {
			if ( rafId !== null ) {
				return;
			}
			rafId = window.requestAnimationFrame( () => {
				rafId = null;
				syncPreview();
			} );
		};

		const observer = new window.MutationObserver( scheduleSync );
		observer.observe( window.document.body, {
			childList: true,
			subtree: true,
		} );

		const interval = window.setInterval( scheduleSync, 500 );

		return () => {
			observer.disconnect();
			window.clearInterval( interval );
			if ( rafId !== null ) {
				window.cancelAnimationFrame( rafId );
			}
		};
	}, [ enabled, meta, postType, previewUrl ] );

	useEffect( () => {
		if ( postType !== config.postType ) {
			return undefined;
		}

		return () => {
			getEditorDocuments()
				.flatMap( getEditorCanvases )
				.forEach( clearPreviewVariables );
		};
	}, [ postType ] );

	return null;
}
