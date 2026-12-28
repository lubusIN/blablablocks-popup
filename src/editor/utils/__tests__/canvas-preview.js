/**
 * Internal dependencies
 */
import {
	buildPreviewUrl,
	getCanvasPreviewVariables,
	readStoredBoolean,
	readStoredString,
	writeStoredValue,
} from '../canvas-preview';

describe( 'canvas-preview utils', () => {
	describe( 'buildPreviewUrl', () => {
		it( 'returns empty string for empty input', () => {
			expect( buildPreviewUrl( '' ) ).toBe( '' );
		} );

		it( 'appends blablablocks_popup_preview_bg=1 to a URL', () => {
			expect( buildPreviewUrl( 'https://example.com/' ) ).toBe(
				'https://example.com/?blablablocks_popup_preview_bg=1'
			);
		} );

		it( 'preserves existing query params and hash fragments', () => {
			expect(
				buildPreviewUrl( 'https://example.com/about/?foo=bar#section' )
			).toBe(
				'https://example.com/about/?foo=bar&blablablocks_popup_preview_bg=1#section'
			);
		} );
	} );

	describe( 'getCanvasPreviewVariables', () => {
		it( 'sets overlay backdrop variable when overlay is enabled', () => {
			const vars = getCanvasPreviewVariables( {
				layout: { overlay: true },
				style: { overlayBackground: 'rgba(0,0,0,0.6)' },
			} );

			expect(
				vars[ '--blablablocks-popup-editor-overlay-backdrop' ]
			).toBe( 'rgba(0,0,0,0.6)' );
		} );

		it( 'sets overlay backdrop variable to transparent when overlay is disabled', () => {
			const vars = getCanvasPreviewVariables( {
				layout: { overlay: false },
				style: { overlayBackground: 'rgba(0,0,0,0.6)' },
			} );

			expect(
				vars[ '--blablablocks-popup-editor-overlay-backdrop' ]
			).toBe( 'transparent' );
		} );
	} );

	describe( 'storage helpers', () => {
		beforeEach( () => {
			window.localStorage.clear();
		} );

		it( 'reads and writes boolean preferences with fallback', () => {
			expect( readStoredBoolean( 'preview_enabled', true ) ).toBe( true );
			writeStoredValue( 'preview_enabled', 'false' );
			expect( readStoredBoolean( 'preview_enabled', true ) ).toBe(
				false
			);
		} );

		it( 'reads and writes string preferences with fallback', () => {
			expect( readStoredString( 'preview_target', 'home' ) ).toBe(
				'home'
			);
			writeStoredValue( 'preview_target', 'page:42' );
			expect( readStoredString( 'preview_target', 'home' ) ).toBe(
				'page:42'
			);
		} );
	} );
} );
