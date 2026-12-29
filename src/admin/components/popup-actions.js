/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import { Button, Flex, Notice, TextControl } from '@wordpress/components';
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
	onActionPerformed,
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
			onActionPerformed?.( items );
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

function RenameModalContent( {
	items,
	onRename,
	closeModal,
	onActionPerformed,
} ) {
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
			onActionPerformed?.( items );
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
 * Build DataViews actions using native RenderModal dialogs.
 *
 * @param {Object}   handlers                Action handler callbacks.
 * @param {Function} handlers.onQuickEdit    Open right-hand Quick Edit overlay sidebar.
 * @param {Function} handlers.onOpenSettings Open full settings modal callback.
 * @param {Function} handlers.onRename       Rename popup callback.
 * @param {Function} handlers.onDuplicate    Duplicate popup callback.
 * @param {Function} handlers.onTrash        Trash popups callback.
 * @param {Function} handlers.onRestore      Restore popups callback.
 * @param {Function} handlers.onDelete       Permanently delete popups callback.
 * @param {Function} handlers.onError        Surface error notice callback.
 * @return {Object[]} DataViews actions list.
 */
export const createPopupActions = ( {
	onQuickEdit,
	onOpenSettings,
	onRename,
	onDuplicate,
	onTrash,
	onRestore,
	onDelete,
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
		modalHeader: __( 'Rename', 'blablablocks-popup' ),
		RenderModal: ( { items, closeModal, onActionPerformed } ) => (
			<RenameModalContent
				items={ items }
				onRename={ onRename }
				closeModal={ closeModal }
				onActionPerformed={ onActionPerformed }
			/>
		),
	},
	{
		id: 'duplicate',
		label: __( 'Duplicate', 'blablablocks-popup' ),
		icon: copy,
		supportsBulk: false,
		isEligible: ( item ) => item.status !== 'trash',
		modalHeader: __( 'Duplicate', 'blablablocks-popup' ),
		RenderModal: ( { items, closeModal, onActionPerformed } ) => (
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
				closeModal={ closeModal }
				onActionPerformed={ onActionPerformed }
			/>
		),
	},
	{
		id: 'trash',
		label: __( 'Trash', 'blablablocks-popup' ),
		icon: trash,
		isPrimary: true,
		supportsBulk: true,
		isEligible: ( item ) => item.status !== 'trash',
		modalHeader: __( 'Trash', 'blablablocks-popup' ),
		RenderModal: ( { items, closeModal, onActionPerformed } ) => (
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
				closeModal={ closeModal }
				onActionPerformed={ onActionPerformed }
				isDestructive
			/>
		),
	},
	{
		id: 'restore',
		label: __( 'Restore', 'blablablocks-popup' ),
		icon: backup,
		isPrimary: true,
		supportsBulk: true,
		isEligible: ( item ) => item.status === 'trash',
		callback: async ( items ) => {
			onError( '' );
			try {
				await onRestore( items );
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
		modalHeader: __( 'Delete permanently', 'blablablocks-popup' ),
		RenderModal: ( { items, closeModal, onActionPerformed } ) => (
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
				closeModal={ closeModal }
				onActionPerformed={ onActionPerformed }
				isDestructive
			/>
		),
	},
];
