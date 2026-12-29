/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { DEFAULT_VIEW, VIEW_STORAGE_KEY } from '../config/constants';

/**
 * Return a popup display title with a translatable fallback.
 *
 * @param {Object} popup Popup record.
 * @return {string} Display title.
 */
export const getPopupTitle = ( popup ) =>
	popup?.title || __( '(no title)', 'blablablocks-popup' );

/**
 * Execute an async action across one or more popups and collect results.
 *
 * @param {Object[]} popups  Popup records.
 * @param {Function} request Async request callback for one popup.
 * @return {Promise<{successful: Object[], failedCount: number}>} Outcome summary.
 */
export const runPopupRequests = async ( popups, request ) => {
	const results = await Promise.allSettled(
		popups.map( async ( popup ) => ( {
			popup,
			result: await request( popup ),
		} ) )
	);

	return {
		successful: results
			.filter( ( result ) => result.status === 'fulfilled' )
			.map( ( result ) => result.value ),
		failedCount: results.filter(
			( result ) => result.status === 'rejected'
		).length,
	};
};

/**
 * Throw a summary error if any bulk requests failed.
 *
 * @param {number} failedCount Number of failed items.
 */
export const reportBulkFailures = ( failedCount ) => {
	if ( ! failedCount ) {
		return;
	}

	throw new Error(
		sprintf(
			/* translators: %d: Number of popup actions that failed. */
			__(
				'%d popup actions could not be completed.',
				'blablablocks-popup'
			),
			failedCount
		)
	);
};

/**
 * Load the persisted DataViews configuration from localStorage.
 *
 * @return {Object} Validated DataViews view state.
 */
export const readStoredView = () => {
	try {
		const raw = window.localStorage.getItem( VIEW_STORAGE_KEY );
		if ( ! raw ) {
			return DEFAULT_VIEW;
		}

		const parsed = JSON.parse( raw );
		if ( ! parsed || typeof parsed !== 'object' ) {
			return DEFAULT_VIEW;
		}

		return {
			...DEFAULT_VIEW,
			...parsed,
			titleField: 'title',
			mediaField: 'media',
			showMedia: parsed.showMedia ?? true,
			page: 1,
			search: '',
		};
	} catch {
		return DEFAULT_VIEW;
	}
};

/**
 * Persist the DataViews layout/field preferences in localStorage.
 *
 * @param {Object} view Current DataViews view state.
 */
export const writeStoredView = ( view ) => {
	try {
		window.localStorage.setItem(
			VIEW_STORAGE_KEY,
			JSON.stringify( {
				type: view.type,
				perPage: view.perPage,
				sort: view.sort,
				fields: view.fields,
				layout: view.layout,
			} )
		);
	} catch {
		// Ignore storage errors (e.g. privacy mode).
	}
};
