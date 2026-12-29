/**
 * Internal dependencies
 */
import { applyInlineStyles } from '../apply-styles';

describe( 'applyInlineStyles', () => {
	const createPopupNode = () => {
		const node = document.createElement( 'div' );
		node.className = 'blablablocks-popup';

		const overlay = document.createElement( 'div' );
		overlay.className = 'blablablocks-popup__overlay';

		const dialog = document.createElement( 'div' );
		dialog.className = 'blablablocks-popup__dialog';

		const close = document.createElement( 'button' );
		close.className = 'blablablocks-popup__close';

		node.appendChild( overlay );
		node.appendChild( dialog );
		node.appendChild( close );

		return { node, overlay, dialog, close };
	};

	it( 'sets data-overlay to false and hides overlay when overlay is false', () => {
		const { node, overlay } = createPopupNode();

		applyInlineStyles( {
			node,
			settings: {
				layout: { overlay: false },
				style: {},
			},
		} );

		expect( node.dataset.overlay ).toBe( 'false' );
		expect( overlay.style.display ).toBe( 'none' );
	} );

	it( 'sets data-overlay to true and shows overlay when overlay is true', () => {
		const { node, overlay } = createPopupNode();

		applyInlineStyles( {
			node,
			settings: {
				layout: { overlay: true },
				style: {},
			},
		} );

		expect( node.dataset.overlay ).toBe( 'true' );
		expect( overlay.style.display ).toBe( 'block' );
	} );

	it( 'applies outer spacing as container padding and zeroes dialog margin', () => {
		const { node, dialog } = createPopupNode();

		applyInlineStyles( {
			node,
			settings: {
				layout: { width: '100%', height: '100%' },
				style: { margin: '16px', padding: '20px' },
			},
		} );

		expect( node.style.padding ).toBe( '16px' );
		expect( dialog.style.margin ).toBe( '0px' );
		expect( dialog.style.padding ).toBe( '20px' );
	} );

	it( 'preserves explicit empty and zero values instead of falling back', () => {
		const { node, dialog } = createPopupNode();

		applyInlineStyles( {
			node,
			settings: {
				layout: { width: '100%', height: '100%' },
				style: {
					margin: '0px',
					padding: '',
					borderRadius: '',
					boxShadow: 'none',
				},
			},
		} );

		expect( node.style.padding ).toBe( '0px' );
		expect( dialog.style.padding ).toBe( '0px' );
		expect( dialog.style.borderRadius ).toBe( '0' );
		expect( dialog.style.boxShadow ).toBe( 'none' );
	} );

	it( 'falls back to default spacing and radius when unset', () => {
		const { node, dialog } = createPopupNode();

		applyInlineStyles( {
			node,
			settings: {
				layout: {},
				style: {},
			},
		} );

		expect( node.style.padding ).toBe( '24px' );
		expect( dialog.style.padding ).toBe( '32px' );
		expect( dialog.style.borderRadius ).toBe( '8px' );
	} );

	it( 'clears split border side styles when switching to flat border', () => {
		const { node, dialog } = createPopupNode();

		applyInlineStyles( {
			node,
			settings: {
				layout: {},
				style: {
					border: {
						top: {
							width: '2px',
							style: 'solid',
							color: '#111111',
						},
					},
				},
			},
		} );

		expect( dialog.style.borderTopWidth ).toBe( '2px' );

		applyInlineStyles( {
			node,
			settings: {
				layout: {},
				style: {
					borderType: 'none',
				},
			},
		} );

		expect( dialog.style.borderTopWidth ).toBe( '0px' );
		expect( dialog.style.borderStyle ).toBe( 'none' );
	} );
} );
