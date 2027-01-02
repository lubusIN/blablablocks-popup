const { test, expect } = require( '@playwright/test' );

const adminPath = '/wp-admin/admin.php?page=blablablocks-popup';
const popupRestPath = '/wp-json/blablablocks-popup/v1/popups';

async function getRestNonce( page ) {
	const startTime = Date.now();
	while ( Date.now() - startTime < 60_000 ) {
		await page.goto( adminPath );
		if (
			page.url().includes( 'wp-login.php' ) ||
			( await page
				.locator( '#user_login' )
				.isVisible()
				.catch( () => false ) )
		) {
			await page.locator( '#user_login' ).fill( 'admin' );
			await page.locator( '#user_pass' ).fill( 'password' );
			await Promise.all( [
				page.waitForURL(
					( url ) => ! url.pathname.includes( 'wp-login.php' )
				),
				page.locator( '#wp-submit' ).click(),
			] );
			await page.goto( adminPath );
		}

		const notAllowed = await page
			.getByText( 'Sorry, you are not allowed to access this page.' )
			.isVisible()
			.catch( () => false );
		if ( notAllowed ) {
			await page.waitForTimeout( 3000 );
			continue;
		}

		const headingVisible = await page
			.getByRole( 'heading', { name: 'Popup', exact: true } )
			.isVisible()
			.catch( () => false );
		if ( headingVisible ) {
			break;
		}

		await page.waitForTimeout( 1000 );
	}

	await expect(
		page.getByRole( 'heading', { name: 'Popup', exact: true } )
	).toBeVisible();
	await expect(
		page.locator( 'script[src*="ver="]' ).first()
	).toBeAttached();

	return page.evaluate( () => window.BlaBlaBlocksPopupAdmin.nonce );
}

async function restRequest( page, nonce, path, options = {} ) {
	const response = await page.request.fetch( path, {
		...options,
		headers: {
			'X-WP-Nonce': nonce,
			...( options.headers || {} ),
		},
	} );

	expect(
		response.ok(),
		`${ options.method || 'GET' } ${ path } returned ${ response.status() }`
	).toBeTruthy();

	return response.json();
}

async function clearPopups( page, nonce ) {
	const popups = await restRequest( page, nonce, popupRestPath );

	await Promise.all(
		popups.map( ( popup ) =>
			restRequest(
				page,
				nonce,
				`${ popupRestPath }/${ popup.id }?force=true`,
				{ method: 'DELETE' }
			)
		)
	);
}

async function createPopup( page, nonce, title ) {
	return restRequest( page, nonce, popupRestPath, {
		method: 'POST',
		data: { title },
	} );
}

async function openRowAction( page, title, action ) {
	const row = page.getByRole( 'row' ).filter( { hasText: title } );

	await expect( row ).toBeVisible();
	await row.getByRole( 'button', { name: 'Actions' } ).click();
	await page.getByRole( 'menuitem', { name: action, exact: true } ).click();
}

const getSnackbar = ( page, message ) =>
	page
		.locator( '.components-snackbar__content' )
		.filter( { hasText: message } );

test.beforeEach( async ( { page } ) => {
	await page.addInitScript( () => {
		try {
			window.localStorage.setItem(
				'WP_PREFERENCES_USER_1',
				JSON.stringify( {
					'core/edit-post': {
						welcomeGuide: false,
						welcomeGuideStyles: false,
						fullscreenMode: false,
					},
				} )
			);
		} catch {}
	} );

	const nonce = await getRestNonce( page );
	await clearPopups( page, nonce );
} );

test( 'creates five sample popups from the empty state', async ( { page } ) => {
	await page.goto( adminPath );
	await expect(
		page.getByRole( 'heading', { name: 'No Popups' } )
	).toBeVisible();
	await expect(
		page.locator( '.blablablocks-popup-empty-state__icon svg' )
	).toBeVisible();

	await page.getByRole( 'button', { name: 'Load Sample' } ).click();
	const sampleDialog = page.getByRole( 'dialog', {
		name: 'Load sample popups',
	} );
	await expect( sampleDialog ).toBeVisible();
	await sampleDialog.getByRole( 'button', { name: 'Load Sample' } ).click();

	for ( const title of [
		'Welcome Discount',
		'Newsletter Slide-in',
		'Free Shipping Bar',
		'Exit Intent Offer',
		'Order Update Toast',
	] ) {
		const sampleRow = page.getByRole( 'row' ).filter( { hasText: title } );
		await expect( sampleRow ).toBeVisible();
		await expect( sampleRow ).toContainText( 'Draft' );
	}

	await expect(
		getSnackbar( page, '5 sample popups created.' )
	).toBeVisible();

	const nonce = await page.evaluate(
		() => window.BlaBlaBlocksPopupAdmin.nonce
	);
	const samplePopups = await restRequest( page, nonce, popupRestPath );
	const samplesByTitle = Object.fromEntries(
		samplePopups.map( ( popup ) => [ popup.title, popup ] )
	);

	expect( samplePopups ).toHaveLength( 5 );
	expect(
		samplesByTitle[ 'Newsletter Slide-in' ].settings.triggers.scroll
	).toBe( true );
	expect(
		samplesByTitle[ 'Exit Intent Offer' ].settings.triggers.exitIntent
	).toBe( true );
	expect(
		samplesByTitle[ 'Order Update Toast' ].settings.advanced.autoClose
	).toBe( 6 );

	const welcomePopup = samplesByTitle[ 'Welcome Discount' ];
	const welcomePost = await restRequest(
		page,
		nonce,
		`/wp-json/wp/v2/blablablocks-popups/${ welcomePopup.id }?context=edit`
	);
	expect( welcomePost.content.raw ).toContain(
		'Save 20% on your first order'
	);
} );

test( 'creates a popup and applies a starter variation', async ( { page } ) => {
	await page.goto( adminPath );
	await expect(
		page.getByRole( 'heading', { name: 'No Popups' } )
	).toBeVisible();
	await expect( page.getByRole( 'button', { name: 'Create' } ) ).toHaveCount(
		1
	);

	await page.getByRole( 'button', { name: 'Create' } ).click();
	const createDialog = page.getByRole( 'dialog', {
		name: 'Draft new: Popup',
	} );
	await createDialog
		.getByRole( 'textbox', { name: 'Title' } )
		.fill( 'Launch offer' );
	await createDialog.getByRole( 'button', { name: 'Create Popup' } ).click();

	await expect( page ).toHaveURL( /post\.php\?post=\d+&action=edit/ );

	const welcomeGuide = page.getByRole( 'dialog', {
		name: /Welcome to the block editor/i,
	} );
	if ( await welcomeGuide.isVisible().catch( () => false ) ) {
		await welcomeGuide
			.getByRole( 'button', { name: /Close/i } )
			.first()
			.click();
	}

	const variationDialog = page.getByRole( 'dialog', {
		name: 'Choose popup type',
	} );
	await expect( variationDialog ).toBeVisible();
	await variationDialog
		.getByRole( 'button', { name: /Modal Popup/ } )
		.click();
	await expect( variationDialog ).toBeHidden();
	await expect(
		page
			.frameLocator( 'iframe[name="editor-canvas"]' )
			.getByText( 'Popup headline', { exact: true } )
	).toBeVisible();

	// Verify the Document Settings panel in the sidebar.
	const sidebarToggle = page.getByLabel( 'Settings', { exact: true } );
	if ( ( await sidebarToggle.getAttribute( 'aria-expanded' ) ) === 'false' ) {
		await sidebarToggle.click();
	}

	const popupTab = page.getByRole( 'tab', { name: 'Popup' } );
	if ( await popupTab.isVisible().catch( () => false ) ) {
		await popupTab.click();
	}

	const documentSettingsPanel = page.locator(
		'.components-panel__body.blablablocks-popup-editor-sidebar'
	);
	await expect( documentSettingsPanel ).toBeVisible();

	const panelToggle = documentSettingsPanel.getByRole( 'button', {
		name: 'Settings',
	} );
	if ( ( await panelToggle.getAttribute( 'aria-expanded' ) ) === 'false' ) {
		await panelToggle.click();
	}

	await expect( documentSettingsPanel.getByText( 'Layout' ) ).toBeVisible();

	// Verify canvas post title is hidden and live preview iframe works.
	const editorCanvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await expect(
		editorCanvas.locator( '.editor-visual-editor__post-title-wrapper' )
	).toBeHidden();

	const livePreviewFrame = editorCanvas.locator(
		'.blablablocks-popup-editor-live-preview__frame'
	);
	await expect( livePreviewFrame ).toHaveCount( 1 );
	await expect( livePreviewFrame ).toHaveAttribute(
		'src',
		/blablablocks_popup_preview_bg=1/
	);

	const previewRow = page.locator( '.blablablocks-popup-preview-row' );
	await expect( previewRow ).toBeVisible();
	await expect( previewRow ).toContainText( 'Homepage' );
	await previewRow.click();

	const previewPopover = page.locator(
		'.blablablocks-popup-preview-popover'
	);
	await expect( previewPopover ).toBeVisible();
	await previewPopover.getByRole( 'radio', { name: /None/ } ).check();
	await expect( livePreviewFrame ).toHaveCount( 0 );
	await expect( previewRow ).toContainText( 'None' );
} );

test( 'saves settings without closing the modal', async ( { page } ) => {
	const nonce = await getRestNonce( page );
	await createPopup( page, nonce, 'Settings test' );
	await page.goto( adminPath );

	await openRowAction( page, 'Settings test', 'Settings' );
	const settingsDialog = page.getByRole( 'dialog', {
		name: 'Settings: Settings test',
	} );
	await settingsDialog.getByRole( 'tab', { name: 'Advanced' } ).click();
	const escapeToggle = settingsDialog.getByRole( 'checkbox', {
		name: 'Prevent ESC close',
	} );

	await escapeToggle.check();
	await settingsDialog.getByRole( 'button', { name: 'Save' } ).click();
	await expect( settingsDialog ).toBeVisible();
	await expect( getSnackbar( page, 'Popup settings saved.' ) ).toBeVisible();
	await settingsDialog.getByRole( 'button', { name: 'Close' } ).click();

	await openRowAction( page, 'Settings test', 'Settings' );
	const reopenedDialog = page.getByRole( 'dialog', {
		name: 'Settings: Settings test',
	} );
	await reopenedDialog.getByRole( 'tab', { name: 'Advanced' } ).click();
	await expect(
		reopenedDialog.getByRole( 'checkbox', { name: 'Prevent ESC close' } )
	).toBeChecked();
} );

test( 'moves a popup to Trash and restores it', async ( { page } ) => {
	const nonce = await getRestNonce( page );
	await createPopup( page, nonce, 'Restore test' );
	await page.goto( adminPath );

	await openRowAction( page, 'Restore test', 'Trash' );
	const confirmDialog = page.getByRole( 'dialog' );
	await expect( confirmDialog ).toContainText(
		'Are you sure you want to move "Restore test" to the trash?'
	);
	await confirmDialog.getByRole( 'button', { name: 'Trash' } ).click();
	await expect( getSnackbar( page, 'Popup moved to Trash.' ) ).toBeVisible();
	await expect(
		page.getByRole( 'cell', { name: 'Restore test' } )
	).toHaveCount( 0 );

	await expect(
		page.getByRole( 'heading', { name: 'No Popups' } )
	).toBeVisible();
	await page.getByRole( 'button', { name: 'View Trash' } ).click();
	await openRowAction( page, 'Restore test', 'Restore' );
	await expect( getSnackbar( page, 'Popup restored.' ) ).toBeVisible();
} );

test( 'opens an accessible frontend dialog and restores focus', async ( {
	page,
} ) => {
	const nonce = await getRestNonce( page );
	const popup = await createPopup( page, nonce, 'Accessible offer' );

	await restRequest( page, nonce, `${ popupRestPath }/${ popup.id }`, {
		method: 'PUT',
		data: {
			status: 'publish',
			settings: {
				advanced: {
					disableScroll: true,
					openSelectors: '.e2e-popup-trigger',
					preventEscClose: false,
				},
				conditions: { includeEntireSite: true },
				triggers: { pageLoad: false },
			},
		},
	} );

	const testPage = await restRequest( page, nonce, '/wp-json/wp/v2/pages', {
		method: 'POST',
		data: {
			title: 'Popup accessibility test',
			content:
				'<button type="button" class="e2e-popup-trigger">Open popup</button>',
			status: 'publish',
		},
	} );

	await page.goto( testPage.link );
	const trigger = page.getByRole( 'button', { name: 'Open popup' } );
	const dialog = page.getByRole( 'dialog', { name: 'Accessible offer' } );

	await trigger.focus();
	await trigger.click();
	await expect( dialog ).toBeVisible();
	await expect( page.locator( 'html' ) ).toHaveClass(
		/blablablocks-popup-scroll-locked/
	);
	await expect(
		dialog.getByRole( 'button', { name: 'Close popup' } )
	).toBeFocused();

	await page.keyboard.press( 'Tab' );
	await expect(
		dialog.getByRole( 'button', { name: 'Close popup' } )
	).toBeFocused();
	await page.keyboard.press( 'Escape' );
	await expect( dialog ).toBeHidden();
	await expect( trigger ).toBeFocused();
	await expect( page.locator( 'html' ) ).not.toHaveClass(
		/blablablocks-popup-scroll-locked/
	);
} );

test( 'opens automatically on page load and closes when clicking overlay', async ( {
	page,
} ) => {
	const nonce = await getRestNonce( page );
	const popup = await createPopup( page, nonce, 'Auto page load popup' );

	await restRequest( page, nonce, `${ popupRestPath }/${ popup.id }`, {
		method: 'PUT',
		data: {
			status: 'publish',
			settings: {
				advanced: {
					preventOverlayClose: false,
					disableScroll: false,
				},
				conditions: { includeEntireSite: true },
				triggers: {
					pageLoad: true,
					pageLoadDelay: 0,
				},
				style: {
					customClass: 'auto-load-custom-class',
				},
			},
		},
	} );

	const testPage = await restRequest( page, nonce, '/wp-json/wp/v2/pages', {
		method: 'POST',
		data: {
			title: 'Auto load test page',
			content: '<p>Content for auto load test</p>',
			status: 'publish',
		},
	} );

	await page.goto( testPage.link );
	const dialog = page.getByRole( 'dialog', { name: 'Auto page load popup' } );
	await expect( dialog ).toBeVisible();

	const popupContainer = page.locator( `#blablablocks-popup-${ popup.id }` );
	await expect( popupContainer ).toHaveClass( /auto-load-custom-class/ );

	// Clicking overlay closes the popup
	await popupContainer
		.locator( '.blablablocks-popup__overlay' )
		.click( { position: { x: 5, y: 5 } } );
	await expect( dialog ).toBeHidden();
} );
