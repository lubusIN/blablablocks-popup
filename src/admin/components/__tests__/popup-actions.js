/**
 * Internal dependencies
 */
import { createPopupActions } from '../popup-actions';

describe( 'createPopupActions', () => {
	const createHandlers = () => ( {
		onQuickEdit: jest.fn(),
		onOpenSettings: jest.fn(),
		onOpenAction: jest.fn(),
		onRestore: jest.fn().mockResolvedValue( undefined ),
		onError: jest.fn(),
	} );

	it( 'uses callback instead of DataViews RenderModal for modal actions', () => {
		const actions = createPopupActions( createHandlers() );

		for ( const id of [ 'rename', 'duplicate', 'trash', 'delete' ] ) {
			const action = actions.find( ( item ) => item.id === id );
			expect( action ).toBeDefined();
			expect( 'RenderModal' in action ).toBe( false );
			expect( typeof action.callback ).toBe( 'function' );
		}
	} );

	it( 'opens trash action modal with only non-trashed items', () => {
		const handlers = createHandlers();
		const actions = createPopupActions( handlers );
		const trashAction = actions.find( ( item ) => item.id === 'trash' );

		const active = { id: 1, status: 'draft' };
		const trashed = { id: 2, status: 'trash' };

		trashAction.callback( [ active, trashed ] );

		expect( handlers.onOpenAction ).toHaveBeenCalledWith( {
			type: 'trash',
			items: [ active ],
		} );
	} );

	it( 'opens delete action modal with only trashed items', () => {
		const handlers = createHandlers();
		const actions = createPopupActions( handlers );
		const deleteAction = actions.find( ( item ) => item.id === 'delete' );

		const active = { id: 1, status: 'publish' };
		const trashed = { id: 2, status: 'trash' };

		deleteAction.callback( [ active, trashed ] );

		expect( handlers.onOpenAction ).toHaveBeenCalledWith( {
			type: 'delete',
			items: [ trashed ],
		} );
	} );

	it( 'restores only trashed items', async () => {
		const handlers = createHandlers();
		const actions = createPopupActions( handlers );
		const restoreAction = actions.find( ( item ) => item.id === 'restore' );

		const active = { id: 1, status: 'publish' };
		const trashed = { id: 2, status: 'trash' };

		await restoreAction.callback( [ active, trashed ] );

		expect( handlers.onError ).toHaveBeenCalledWith( '' );
		expect( handlers.onRestore ).toHaveBeenCalledWith( [ trashed ] );
	} );
} );
