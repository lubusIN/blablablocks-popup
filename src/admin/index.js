/**
 * WordPress dependencies
 */
import { __, _n, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import {
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	Notice,
	SnackbarList,
	Spinner,
} from '@wordpress/components';
import { DataViews, filterSortAndPaginate } from '@wordpress/dataviews';
import {
	createRoot,
	useCallback,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';

/**
 * Internal dependencies
 */
import { CreatePopupModal } from './components/create-popup-modal';
import { EmptyPopupsState } from './components/empty-popups-state';
import {
	createPopupActions,
	PopupActionModal,
} from './components/popup-actions';
import { createPopupFields } from './components/popup-fields';
import { QuickViewPanel } from './components/quick-view-panel';
import { SettingsModal } from './components/settings-modal';
import {
	ADMIN_APP_TITLE,
	ADMIN_ROOT_ID,
	REST_POPUPS_PATH,
	REST_SAMPLE_POPUPS_PATH,
	SNACKBAR_ID_PREFIX,
} from './config/constants';
import { config } from './config/wordpress';
import {
	readStoredView,
	reportBulkFailures,
	runPopupRequests,
	writeStoredView,
} from './utils/view';
import {
	getVariationEditUrl,
	rememberVariationPost,
} from '../shared/variation';

apiFetch.use( apiFetch.createNonceMiddleware( config.nonce ) );

const replaceSuccessfulPopups = ( current, successful ) => {
	const updatedById = new Map(
		successful.map( ( { result } ) => [ result.id, result ] )
	);
	return current.map( ( item ) => updatedById.get( item.id ) || item );
};

/**
 * BlaBlaBlocks Popup admin application.
 */
function App() {
	const [ popups, setPopups ] = useState( [] );
	const [ isLoading, setIsLoading ] = useState( true );
	const [ error, setError ] = useState( '' );
	const [ modalPopup, setModalPopup ] = useState( null );
	const [ modalInitialTab, setModalInitialTab ] = useState( undefined );

	const openSettingsModal = useCallback( ( popup, tab ) => {
		setModalInitialTab( tab );
		setModalPopup( popup );
	}, [] );
	const [ isCreating, setIsCreating ] = useState( false );
	const [ isCreatingSamples, setIsCreatingSamples ] = useState( false );
	const [ selection, setSelection ] = useState( [] );
	const [ quickViewId, setQuickViewId ] = useState( null );
	const [ pendingAction, setPendingAction ] = useState( null );
	const [ snackbars, setSnackbars ] = useState( [] );
	const [ view, setView ] = useState( readStoredView );

	const handleViewChange = useCallback( ( nextView ) => {
		setView( nextView );
		writeStoredView( nextView );
	}, [] );

	const fetchPopups = useCallback( async () => {
		setIsLoading( true );
		setError( '' );
		try {
			setPopups( await apiFetch( { path: REST_POPUPS_PATH } ) );
		} catch ( apiError ) {
			setError(
				apiError?.message ||
					__( 'Could not load popups.', 'blablablocks-popup' )
			);
		} finally {
			setIsLoading( false );
		}
	}, [] );

	useEffect( () => {
		fetchPopups();
	}, [ fetchPopups ] );

	const addSnackbar = useCallback( ( content ) => {
		setSnackbars( ( current ) => [
			...current,
			{
				id: `${ SNACKBAR_ID_PREFIX }-${ Date.now() }-${
					current.length
				}`,
				content,
			},
		] );
	}, [] );

	const removeSnackbar = useCallback( ( id ) => {
		setSnackbars( ( current ) =>
			current.filter( ( snackbar ) => snackbar.id !== id )
		);
	}, [] );

	const replacePopup = useCallback( ( updated ) => {
		setPopups( ( current ) =>
			current.map( ( item ) =>
				item.id === updated.id ? updated : item
			)
		);
	}, [] );

	const createSamplePopups = useCallback( async () => {
		setIsCreatingSamples( true );
		setError( '' );

		try {
			const samplePopups = await apiFetch( {
				path: REST_SAMPLE_POPUPS_PATH,
				method: 'POST',
			} );

			setPopups( ( current ) => [ ...samplePopups, ...current ] );
			addSnackbar(
				sprintf(
					/* translators: %d: Number of sample popups created. */
					_n(
						'%d sample popup created.',
						'%d sample popups created.',
						samplePopups.length,
						'blablablocks-popup'
					),
					samplePopups.length
				)
			);
		} catch ( apiError ) {
			setError(
				apiError?.message ||
					__(
						'The sample popups could not be created.',
						'blablablocks-popup'
					)
			);
		} finally {
			setIsCreatingSamples( false );
		}
	}, [ addSnackbar ] );

	const updatePopup = useCallback(
		async ( popup, updates ) => {
			const result = await apiFetch( {
				path: `${ REST_POPUPS_PATH }/${ popup.id }`,
				method: 'PUT',
				data: updates,
			} );
			replacePopup( result );
			addSnackbar( __( 'Popup updated.', 'blablablocks-popup' ) );
			return result;
		},
		[ addSnackbar, replacePopup ]
	);

	const renamePopup = useCallback(
		( popup, title ) => updatePopup( popup, { title } ),
		[ updatePopup ]
	);

	const duplicatePopup = useCallback(
		async ( popup ) => {
			const result = await apiFetch( {
				path: `${ REST_POPUPS_PATH }/${ popup.id }/duplicate`,
				method: 'POST',
			} );
			setPopups( ( current ) => [ result, ...current ] );
			addSnackbar( __( 'Popup duplicated.', 'blablablocks-popup' ) );
		},
		[ addSnackbar ]
	);

	const runBulkPopupAction = useCallback(
		async ( items, request, applyUpdates, successMessage ) => {
			const popupsList = Array.isArray( items ) ? items : [ items ];
			const { successful, failedCount } = await runPopupRequests(
				popupsList,
				request
			);

			if ( successful.length ) {
				setPopups( ( current ) => applyUpdates( current, successful ) );
				addSnackbar( successMessage( successful.length ) );
			}

			reportBulkFailures( failedCount );
		},
		[ addSnackbar ]
	);

	const trashPopups = useCallback(
		( items ) =>
			runBulkPopupAction(
				items,
				( popup ) =>
					apiFetch( {
						path: `${ REST_POPUPS_PATH }/${ popup.id }`,
						method: 'DELETE',
					} ),
				replaceSuccessfulPopups,
				( count ) =>
					count === 1
						? __( 'Popup moved to Trash.', 'blablablocks-popup' )
						: sprintf(
								/* translators: %d: Number of popups moved to Trash. */
								__(
									'%d popups moved to Trash.',
									'blablablocks-popup'
								),
								count
						  )
			),
		[ runBulkPopupAction ]
	);

	const restorePopups = useCallback(
		( items ) =>
			runBulkPopupAction(
				items,
				( popup ) =>
					apiFetch( {
						path: `${ REST_POPUPS_PATH }/${ popup.id }/restore`,
						method: 'POST',
					} ),
				replaceSuccessfulPopups,
				( count ) =>
					count === 1
						? __( 'Popup restored.', 'blablablocks-popup' )
						: sprintf(
								/* translators: %d: Number of restored popups. */
								__(
									'%d popups restored.',
									'blablablocks-popup'
								),
								count
						  )
			),
		[ runBulkPopupAction ]
	);

	const permanentlyDeletePopups = useCallback(
		( items ) =>
			runBulkPopupAction(
				items,
				( popup ) =>
					apiFetch( {
						path: `${ REST_POPUPS_PATH }/${ popup.id }?force=true`,
						method: 'DELETE',
					} ),
				( current, successful ) => {
					const deletedIds = successful.map(
						( { popup } ) => popup.id
					);
					return current.filter(
						( item ) => ! deletedIds.includes( item.id )
					);
				},
				( count ) =>
					count === 1
						? __(
								'Popup permanently deleted.',
								'blablablocks-popup'
						  )
						: sprintf(
								/* translators: %d: Number of permanently deleted popups. */
								__(
									'%d popups permanently deleted.',
									'blablablocks-popup'
								),
								count
						  )
			),
		[ runBulkPopupAction ]
	);

	const hasStatusFilter = useMemo(
		() => view.filters?.some( ( filter ) => filter.field === 'status' ),
		[ view.filters ]
	);
	const visiblePopups = useMemo(
		() =>
			hasStatusFilter
				? popups
				: popups.filter( ( popup ) => popup.status !== 'trash' ),
		[ hasStatusFilter, popups ]
	);

	useEffect( () => {
		if ( ! selection.length ) {
			return;
		}
		const validIds = new Set(
			visiblePopups.map( ( p ) => String( p.id ) )
		);
		const nextSelection = selection.filter( ( id ) => validIds.has( id ) );
		if ( nextSelection.length !== selection.length ) {
			setSelection( nextSelection );
		}
	}, [ selection, visiblePopups ] );

	useEffect( () => {
		if (
			quickViewId !== null &&
			! visiblePopups.some(
				( popup ) => String( popup.id ) === quickViewId
			)
		) {
			setQuickViewId( null );
		}
	}, [ quickViewId, visiblePopups ] );

	const quickViewPopup = useMemo( () => {
		if ( quickViewId === null ) {
			return null;
		}
		return (
			visiblePopups.find(
				( popup ) => String( popup.id ) === quickViewId
			) || null
		);
	}, [ quickViewId, visiblePopups ] );

	const fields = useMemo(
		() => createPopupFields( visiblePopups ),
		[ visiblePopups ]
	);

	const actions = useMemo(
		() =>
			createPopupActions( {
				onQuickEdit: ( item ) => setQuickViewId( String( item.id ) ),
				onOpenSettings: openSettingsModal,
				onOpenAction: setPendingAction,
				onRestore: restorePopups,
				onError: setError,
			} ),
		[ openSettingsModal, restorePopups ]
	);

	const processedPopups = useMemo(
		() => filterSortAndPaginate( visiblePopups, view, fields ),
		[ visiblePopups, view, fields ]
	);
	const hasActivePopups = useMemo(
		() => popups.some( ( popup ) => popup.status !== 'trash' ),
		[ popups ]
	);
	const hasTrashedPopups = useMemo(
		() => popups.some( ( popup ) => popup.status === 'trash' ),
		[ popups ]
	);
	const showTrash = useCallback( () => {
		handleViewChange( {
			...view,
			page: 1,
			filters: [
				...( view.filters || [] ).filter(
					( filter ) => filter.field !== 'status'
				),
				{
					field: 'status',
					operator: 'isAny',
					value: [ 'trash' ],
				},
			],
		} );
	}, [ handleViewChange, view ] );

	const isInitialLoading = isLoading && popups.length === 0;
	const isEmptyCollection =
		! isLoading && ! hasActivePopups && ! hasStatusFilter;

	return (
		<div className="blablablocks-popup-admin">
			<div className="blablablocks-popup-admin__page">
				<Flex
					className="blablablocks-popup-admin__header"
					align="center"
				>
					<FlexBlock>
						<h1 className="blablablocks-popup-admin__title">
							{ ADMIN_APP_TITLE }
						</h1>
					</FlexBlock>
					{ hasActivePopups && (
						<FlexItem>
							<Button
								__next40pxDefaultSize
								size="compact"
								variant="primary"
								onClick={ () => setIsCreating( true ) }
							>
								{ __( 'Add Popup', 'blablablocks-popup' ) }
							</Button>
						</FlexItem>
					) }
				</Flex>

				{ error && (
					<div className="blablablocks-popup-admin__notice">
						<Notice
							status="error"
							onRemove={ () => setError( '' ) }
						>
							{ error }
						</Notice>
					</div>
				) }
				{ ( ! error || popups.length > 0 ) && isInitialLoading && (
					<div className="blablablocks-popup-admin__loading">
						<Spinner />
					</div>
				) }
				{ ( ! error || popups.length > 0 ) &&
					! isInitialLoading &&
					isEmptyCollection && (
						<EmptyPopupsState
							onCreate={ () => setIsCreating( true ) }
							onCreateSamples={ createSamplePopups }
							onViewTrash={ showTrash }
							isCreatingSamples={ isCreatingSamples }
							hasTrashedPopups={ hasTrashedPopups }
						/>
					) }
				{ ( ! error || popups.length > 0 ) &&
					! isInitialLoading &&
					! isEmptyCollection && (
						<div
							className={ `blablablocks-popup-admin__workspace${
								quickViewPopup ? ' has-quick-view' : ''
							}` }
						>
							<div className="blablablocks-popup-admin__dataviews">
								<DataViews
									data={ processedPopups.data }
									fields={ fields }
									view={ view }
									onChangeView={ handleViewChange }
									getItemId={ ( item ) => String( item.id ) }
									selection={ selection }
									onChangeSelection={ setSelection }
									isLoading={ isLoading }
									isItemClickable={ () => true }
									onClickItem={ ( item ) =>
										setQuickViewId( String( item.id ) )
									}
									defaultLayouts={ {
										table: {
											showMedia: true,
										},
										grid: {
											badgeFields: [
												'status',
												'devicesSummary',
											],
											density: 'balanced',
											showMedia: true,
										},
										list: {
											density: 'comfortable',
											showMedia: true,
										},
									} }
									actions={ actions }
									paginationInfo={
										processedPopups.paginationInfo
									}
								/>
							</div>
							{ quickViewPopup && (
								<QuickViewPanel
									popup={ quickViewPopup }
									disableEscape={
										!! modalPopup || !! pendingAction
									}
									onClose={ () => setQuickViewId( null ) }
									onUpdate={ updatePopup }
									onOpenSettings={ openSettingsModal }
								/>
							) }
						</div>
					) }
			</div>

			{ isCreating && (
				<CreatePopupModal
					onClose={ () => setIsCreating( false ) }
					onSaved={ ( popup ) => {
						if ( popup?.editUrl ) {
							rememberVariationPost( popup.id );
							window.location.href = getVariationEditUrl(
								popup.editUrl
							);
							return;
						}

						setPopups( ( current ) => [ popup, ...current ] );
						setIsCreating( false );
						addSnackbar(
							__( 'Popup created.', 'blablablocks-popup' )
						);
					} }
				/>
			) }

			{ modalPopup && (
				<SettingsModal
					popup={ modalPopup }
					initialTab={ modalInitialTab }
					onClose={ () => {
						setModalPopup( null );
						setModalInitialTab( undefined );
					} }
					onSaved={ ( popup ) => {
						replacePopup( popup );
						setModalPopup( popup );
						addSnackbar(
							__( 'Popup settings saved.', 'blablablocks-popup' )
						);
					} }
				/>
			) }

			<PopupActionModal
				action={ pendingAction }
				onClose={ () => setPendingAction( null ) }
				onRename={ renamePopup }
				onDuplicate={ duplicatePopup }
				onTrash={ trashPopups }
				onDelete={ permanentlyDeletePopups }
			/>

			<SnackbarList
				className="blablablocks-popup-snackbar-list"
				notices={ snackbars }
				onRemove={ removeSnackbar }
			/>
		</div>
	);
}

const root = document.getElementById( ADMIN_ROOT_ID );

if ( root ) {
	createRoot( root ).render( <App /> );
}
