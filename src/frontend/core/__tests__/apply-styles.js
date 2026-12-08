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
} );
