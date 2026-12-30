jest.mock( '@wordpress/interactivity', () => ( {
	getConfig: () => ( {} ),
} ) );

/**
 * Internal dependencies
 */
import { passesRules } from '../rules';
import {
	localStore,
	pageKey,
	popupCountKey,
	sessionsKey,
} from '../../utils/storage';
import { runtime } from '../../utils/browser';

const setViewport = ( isMatch ) => {
	window.blablablocksPopupViewport = { isViewportMatch: isMatch };
};

const setReferrer = ( value ) => {
	Object.defineProperty( document, 'referrer', {
		value,
		configurable: true,
	} );
};

describe( 'passesRules', () => {
	beforeEach( () => {
		localStore.clear();
		runtime.isLoggedIn = false;
		runtime.userRoles = [];
		runtime.homeUrl = 'https://example.com';
		setViewport( () => false );
		setReferrer( '' );
	} );

	it( 'allows popup when no restricting rules are set', () => {
		expect( passesRules( { id: '1', settings: { rules: {} } } ) ).toBe(
			true
		);
	} );

	it( 'filters by device type', () => {
		setViewport( ( query ) => query === '< medium' );

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { devices: [ 'desktop' ] } },
			} )
		).toBe( false );

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { devices: [ 'mobile' ] } },
			} )
		).toBe( true );
	} );

	it( 'hides for logged-in users and matching roles', () => {
		runtime.isLoggedIn = true;
		runtime.userRoles = [ 'editor' ];

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { hideLoggedIn: true } },
			} )
		).toBe( false );

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { hideRoles: [ 'editor' ] } },
			} )
		).toBe( false );

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { hideRoles: [ 'subscriber' ] } },
			} )
		).toBe( true );
	} );

	it( 'enforces pageViews, sessions, and maxDisplays limits', () => {
		localStore.setItem( pageKey, '2' );
		localStore.setItem( sessionsKey, '1' );
		localStore.setItem( popupCountKey( '42', 'open' ), '3' );

		expect(
			passesRules( {
				id: '42',
				settings: { rules: { pageViews: true, pageViewsCount: 3 } },
			} )
		).toBe( false );
		expect(
			passesRules( {
				id: '42',
				settings: { rules: { pageViews: true, pageViewsCount: 2 } },
			} )
		).toBe( true );
		expect(
			passesRules( {
				id: '42',
				settings: { rules: { sessions: true, sessionsCount: 2 } },
			} )
		).toBe( false );
		expect(
			passesRules( {
				id: '42',
				settings: {
					rules: {
						maxDisplays: true,
						maxDisplaysCount: 3,
						countMode: 'open',
					},
				},
			} )
		).toBe( false );
	} );

	it( 'evaluates referrer rules and arrivingFrom sources', () => {
		setReferrer( 'https://www.google.com/search?q=test' );

		expect(
			passesRules( {
				id: '1',
				settings: {
					rules: {
						referrerUrl: true,
						referrerMode: 'show',
						referrerPattern: 'google.com',
					},
				},
			} )
		).toBe( true );

		expect(
			passesRules( {
				id: '1',
				settings: {
					rules: {
						referrerUrl: true,
						referrerMode: 'hide',
						referrerPattern: '^https://.*google\\.com',
						referrerRegex: true,
					},
				},
			} )
		).toBe( false );

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { arrivingFrom: [ 'search' ] } },
			} )
		).toBe( true );

		expect(
			passesRules( {
				id: '1',
				settings: { rules: { arrivingFrom: [ 'internal' ] } },
			} )
		).toBe( false );
	} );

	it( 'fails safely on invalid referrer regex', () => {
		setReferrer( 'https://example.org' );

		expect(
			passesRules( {
				id: '1',
				settings: {
					rules: {
						referrerUrl: true,
						referrerMode: 'show',
						referrerPattern: '[invalid',
						referrerRegex: true,
					},
				},
			} )
		).toBe( false );
	} );
} );
