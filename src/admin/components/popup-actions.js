/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import {
	Button,
	Flex,
	Modal,
	Notice,
	TextControl,
} from '@wordpress/components';
import { useState } from '@wordpress/element';
import {
	backup,
	copy,
	external,
	pencil,
	settings,
	trash,
} from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { getPopupTitle } from '../utils/view';

function ActionConfirmContent( {
	message,
	confirmLabel,
	onConfirm,
	closeModal,
	items,
	isDestructive = false,
} ) {
	const [ isBusy, setIsBusy ] = useState( false );
	const [ error, setError ] = useState( '' );

	const handleConfirm = async () => {
		setIsBusy( true );
		setError( '' );

		try {
			await onConfirm( items );
			closeModal?.();
		} catch ( apiError ) {
			setError(
				apiError?.message ||
					__(
						'The action could not be completed.',
						'blablablocks-popup'
					)
			);
		} finally {
			setIsBusy( false );
		}
	};

	return (
		<div className="blablablocks-popup-action-modal">
			{ error && (
				<Notice status="error" isDismissible={ false }>
					{ error }
				</Notice>
			) }
			<p className="blablablocks-popup-action-modal__message">
				{ message }
			</p>
			<Flex justify="flex-end" gap={ 2 }>
				<Button
					variant="tertiary"
					onClick={ closeModal }
					disabled={ isBusy }
				>
					{ __( 'Cancel', 'blablablocks-popup' ) }
				</Button>
				<Button
					variant="primary"
					isDestructive={ isDestructive }
					onClick={ handleConfirm }
					isBusy={ isBusy }
					disabled={ isBusy }
				>
					{ confirmLabel }
				</Button>
			</Flex>
		</div>
	);
}

function RenameModalContent( { items, onRename, closeModal } ) {
	const popup = items[ 0 ];
	const [ title, setTitle ] = useState( popup?.title || '' );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ error, setError ] = useState( '' );

	const handleSubmit = async ( event ) => {
		event.preventDefault();
		const trimmed = title.trim();

		if ( ! trimmed ) {
			return;
		}

		setIsSaving( true );
		setError( '' );

		try {
			await onRename( popup, trimmed );
			closeModal?.();
		} catch ( apiError ) {
			setError(
				apiError?.message ||
					__( 'Could not rename popup.', 'blablablocks-popup' )
			);
		} finally {
			setIsSaving( false );
		}
	};

	return (
		<form
			onSubmit={ handleSubmit }
			className="blablablocks-popup-action-modal"
		>
			{ error && (
				<Notice status="error" isDismissible={ false }>
					{ error }
				</Notice>
			) }
			<TextControl
				__next40pxDefaultSize
				__nextHasNoMarginBottom
				label={ __( 'Name', 'blablablocks-popup' ) }
				value={ title }
				onChange={ setTitle }
			/>
			<Flex
				className="blablablocks-popup-modal-actions"
				justify="flex-end"
				gap={ 2 }
			>
				<Button
					variant="tertiary"
					onClick={ closeModal }
					disabled={ isSaving }
				>
					{ __( 'Cancel', 'blablablocks-popup' ) }
				</Button>
				<Button
					variant="primary"
					type="submit"
					isBusy={ isSaving }
					disabled={ isSaving || ! title.trim() }
				>
					{ __( 'Save', 'blablablocks-popup' ) }
				</Button>
			</Flex>
		</form>
	);
}

/**
 * Render confirmation and rename modals directly with the public Modal API so
 * actions never depend on DataViews' internal ActionModal private APIs.
 *
 * @param {Object}   props             Component properties.
 * @param {Object}   props.action      Pending action (`{ type, items }`).
 * @param {Function} props.onClose     Close modal callback.
 * @param {Function} props.onRename    Rename popup callback.
 * @param {Function} props.onDuplicate Duplicate popup callback.
 * @param {Function} props.onTrash     Trash popups callback.
 * @param {Function} props.onDelete    Permanently delete popups callback.
 * @return {Element|null} Action modal element.
 */
export function PopupActionModal( {
	action,
	onClose,
	onRename,
	onDuplicate,
	onTrash,
	onDelete,
} ) {
	if ( ! action || ! action.items?.length ) {
		return null;
	}

	const { type, items } = action;
	let title = __( 'Rename', 'blablablocks-popup' );
	let content = null;

	if ( type === 'rename' ) {
		title = __( 'Rename', 'blablablocks-popup' );
		content = (
			<RenameModalContent
				items={ items }
				onRename={ onRename }
				closeModal={ onClose }
			/>
		);
	} else if ( type === 'duplicate' ) {
		title = __( 'Duplicate', 'blablablocks-popup' );
		content = (
			<ActionConfirmContent
				items={ items }
				message={ sprintf(
					/* translators: %s: Popup title. */
					__(
						'Are you sure you want to duplicate "%s"?',
						'blablablocks-popup'
					),
					getPopupTitle( items[ 0 ] )
				) }
				confirmLabel={ __( 'Duplicate', 'blablablocks-popup' ) }
				onConfirm={ ( selected ) => onDuplicate( selected[ 0 ] ) }
				closeModal={ onClose }
			/>
		);
	} else if ( type === 'trash' ) {
		title = __( 'Trash', 'blablablocks-popup' );
		content = (
			<ActionConfirmContent
				items={ items }
				message={
					items.length === 1
						? sprintf(
								/* translators: %s: Popup title. */
								__(
									'Are you sure you want to move "%s" to the trash?',
									'blablablocks-popup'
								),
								getPopupTitle( items[ 0 ] )
						  )
						: sprintf(
								/* translators: %d: Number of popups to move to Trash. */
								__(
									'Are you sure you want to move %d popups to the trash?',
									'blablablocks-popup'
								),
								items.length
						  )
				}
				confirmLabel={ __( 'Trash', 'blablablocks-popup' ) }
				onConfirm={ onTrash }
				closeModal={ onClose }
				isDestructive
			/>
		);
	} else if ( type === 'delete' ) {
		title = __( 'Delete permanently', 'blablablocks-popup' );
		content = (
			<ActionConfirmContent
				items={ items }
				message={
					items.length === 1
						? sprintf(
								/* translators: %s: Popup title. */
								__(
									'Are you sure you want to permanently delete "%s"? This cannot be undone.',
									'blablablocks-popup'
								),
								getPopupTitle( items[ 0 ] )
						  )
						: sprintf(
								/* translators: %d: Number of popups to permanently delete. */
								__(
									'Are you sure you want to permanently delete %d popups? This cannot be undone.',
									'blablablocks-popup'
								),
								items.length
						  )
				}
				confirmLabel={ __(
					'Delete permanently',
					'blablablocks-popup'
				) }
				onConfirm={ onDelete }
				closeModal={ onClose }
				isDestructive
			/>
		);
	}

	if ( ! content ) {
		return null;
	}

	return (
		<Modal
			title={ title }
			size="medium"
			onRequestClose={ onClose }
			overlayClassName={ `dataviews-action-modal dataviews-action-modal__${ type }` }
		>
			{ content }
		</Modal>
	);
}

/**
 * Build DataViews actions using app-managed confirmation/rename modals.
 *
 * @param {Object}   handlers                Action handler callbacks.
 * @param {Function} handlers.onQuickEdit    Open right-hand Quick Edit overlay sidebar.
 * @param {Function} handlers.onOpenSettings Open full settings modal callback.
 * @param {Function} handlers.onOpenAction   Open rename/duplicate/trash/delete modal callback.
 * @param {Function} handlers.onRestore      Restore popups callback.
 * @param {Function} handlers.onError        Surface error notice callback.
 * @return {Object[]} DataViews actions list.
 */
export const createPopupActions = ( {
	onQuickEdit,
	onOpenSettings,
	onOpenAction,
	onRestore,
	onError,
} ) => [
	{
		id: 'edit-content',
		label: __( 'Edit', 'blablablocks-popup' ),
		icon: external,
		isPrimary: false,
		supportsBulk: false,
		isEligible: ( item ) => item.status !== 'trash',
		callback: ( items ) => {
			const item = Array.isArray( items ) ? items[ 0 ] : items;
			if ( item?.editUrl ) {
				window.location.href = item.editUrl;
			}
		},
	},
	{
		id: 'quick-edit',
		label: __( 'Quick Edit', 'blablablocks-popup' ),
		icon: pencil,
		isPrimary: true,
		supportsBulk: false,
		isEligible: ( item ) => item.status !== 'trash',
		callback: ( items ) => {
			onQuickEdit( Array.isArray( items ) ? items[ 0 ] : items );
		},
	},
	{
		id: 'edit-settings',
		label: __( 'Settings', 'blablablocks-popup' ),
		icon: settings,
		isPrimary: true,
		supportsBulk: false,
		isEligible: ( item ) => item.status !== 'trash',
		callback: ( items ) => {
			onOpenSettings( Array.isArray( items ) ? items[ 0 ] : items );
		},
	},
	{
		id: 'rename',
		label: __( 'Rename', 'blablablocks-popup' ),
		supportsBulk: false,
		isEligible: ( item ) => item.status !== 'trash',
		callback: ( items ) => {
			const item = Array.isArray( items ) ? items[ 0 ] : items;
			if ( item ) {
				onOpenAction( { type: 'rename', items: [ item ] } );
			}
		},
	},
	{
		id: 'duplicate',
		label: __( 'Duplicate', 'blablablocks-popup' ),
		icon: copy,
		supportsBulk: false,
		isEligible: ( item ) => item.status !== 'trash',
		callback: ( items ) => {
			const item = Array.isArray( items ) ? items[ 0 ] : items;
			if ( item ) {
				onOpenAction( { type: 'duplicate', items: [ item ] } );
			}
		},
	},
	{
		id: 'trash',
		label: __( 'Trash', 'blablablocks-popup' ),
		icon: trash,
		isPrimary: true,
		supportsBulk: true,
		isEligible: ( item ) => item.status !== 'trash',
		callback: ( items ) => {
			const list = ( Array.isArray( items ) ? items : [ items ] ).filter(
				( item ) => item && item.status !== 'trash'
			);
			if ( list.length ) {
				onOpenAction( { type: 'trash', items: list } );
			}
		},
	},
	{
		id: 'restore',
		label: __( 'Restore', 'blablablocks-popup' ),
		icon: backup,
		isPrimary: true,
		supportsBulk: true,
		isEligible: ( item ) => item.status === 'trash',
		callback: async ( items ) => {
			const list = ( Array.isArray( items ) ? items : [ items ] ).filter(
				( item ) => item && item.status === 'trash'
			);
			if ( ! list.length ) {
				return;
			}
			onError( '' );
			try {
				await onRestore( list );
			} catch ( apiError ) {
				onError(
					apiError?.message ||
						__(
							'The action could not be completed.',
							'blablablocks-popup'
						)
				);
			}
		},
	},
	{
		id: 'delete',
		label: __( 'Permanently delete', 'blablablocks-popup' ),
		supportsBulk: true,
		isEligible: ( item ) => item.status === 'trash',
		callback: ( items ) => {
			const list = ( Array.isArray( items ) ? items : [ items ] ).filter(
				( item ) => item && item.status === 'trash'
			);
			if ( list.length ) {
				onOpenAction( { type: 'delete', items: list } );
			}
		},
	},
];
