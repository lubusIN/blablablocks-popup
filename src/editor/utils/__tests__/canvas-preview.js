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

		it( 'does not cap 100% width and preserves empty or zero spacing values', () => {
			const vars = getCanvasPreviewVariables( {
				layout: { width: '100%', height: '100%' },
				style: {
					margin: '0px',
					padding: '',
					borderRadius: '',
					boxShadow: 'none',
				},
			} );

			expect( vars[ '--blablablocks-popup-editor-width' ] ).toBe(
				'100%'
			);
			expect( vars[ '--blablablocks-popup-editor-height' ] ).toBe(
				'100%'
			);
			expect( vars[ '--blablablocks-popup-editor-margin' ] ).toBe(
				'0px'
			);
			expect( vars[ '--blablablocks-popup-editor-padding' ] ).toBe( '0' );
			expect( vars[ '--blablablocks-popup-editor-radius' ] ).toBe( '0' );
			expect( vars[ '--blablablocks-popup-editor-box-shadow' ] ).toBe(
				'none'
			);
		} );

		it( 'falls back to default spacing and radius when unset', () => {
			const vars = getCanvasPreviewVariables( {
				layout: {},
				style: {},
			} );

			expect( vars[ '--blablablocks-popup-editor-margin' ] ).toBe(
				'24px'
			);
			expect( vars[ '--blablablocks-popup-editor-padding' ] ).toBe(
				'32px'
			);
			expect( vars[ '--blablablocks-popup-editor-radius' ] ).toBe(
				'8px'
			);
		} );

		it( 'passes through box shadow when set', () => {
			const vars = getCanvasPreviewVariables( {
				layout: {},
				style: { boxShadow: '0 20px 60px rgba(0,0,0,0.24)' },
			} );

			expect( vars[ '--blablablocks-popup-editor-box-shadow' ] ).toBe(
				'0 20px 60px rgba(0,0,0,0.24)'
			);
		} );

		it( 'emits per-side CSS variables for split borders', () => {
			const vars = getCanvasPreviewVariables( {
				layout: {},
				style: {
					border: {
						top: {
							width: '2px',
							style: 'dashed',
							color: '#ff0000',
						},
					},
				},
			} );

			expect( vars[ '--blablablocks-popup-editor-border' ] ).toBe(
				'0 solid transparent'
			);
			expect( vars[ '--blablablocks-popup-editor-border-top' ] ).toBe(
				'2px dashed #ff0000'
			);
			expect( vars[ '--blablablocks-popup-editor-border-bottom' ] ).toBe(
				'0 solid transparent'
			);
		} );

		it( 'uses flat style.border object when provided', () => {
			const vars = getCanvasPreviewVariables( {
				layout: {},
				style: {
					border: {
						width: '3px',
						style: 'solid',
						color: '#123456',
					},
				},
			} );

			expect( vars[ '--blablablocks-popup-editor-border' ] ).toBe(
				'3px solid #123456'
			);
			expect( vars[ '--blablablocks-popup-editor-border-top' ] ).toBe(
				'3px solid #123456'
			);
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
