/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { Button, Flex, Modal } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { Icon, plus } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { popupIcon } from '../../shared/icons';

/**
 * Empty state displayed when the popup collection is empty.
 *
 * @param {Object}   props                   Component properties.
 * @param {Function} props.onCreate          Create callback.
 * @param {Function} props.onCreateSamples   Sample creation callback.
 * @param {Function} props.onViewTrash       Trash view callback.
 * @param {boolean}  props.isCreatingSamples Whether samples are being created.
 * @param {boolean}  props.hasTrashedPopups  Whether trashed popups exist.
 */
export function EmptyPopupsState( {
	onCreate,
	onCreateSamples,
	onViewTrash,
	isCreatingSamples,
	hasTrashedPopups,
} ) {
	const [ isConfirmingSamples, setIsConfirmingSamples ] = useState( false );

	const handleConfirmSamples = async () => {
		await onCreateSamples();
		setIsConfirmingSamples( false );
	};

	return (
		<div className="blablablocks-popup-empty-state">
			<div
				className="blablablocks-popup-empty-state__icon"
				aria-hidden="true"
			>
				<Icon icon={ popupIcon } size={ 24 } />
			</div>
			<h2 className="blablablocks-popup-empty-state__title">
				{ __( 'No Popups', 'blablablocks-popup' ) }
			</h2>
			<p className="blablablocks-popup-empty-state__description">
				{ __( 'Create a popup to get started.', 'blablablocks-popup' ) }
			</p>
			<Flex
				className="blablablocks-popup-empty-state__actions"
				gap={ 2 }
				justify="center"
				expanded={ false }
			>
				<Button
					className="blablablocks-popup-empty-state__button"
					variant="primary"
					icon={ plus }
					onClick={ onCreate }
					disabled={ isCreatingSamples }
				>
					{ __( 'Create', 'blablablocks-popup' ) }
				</Button>
				<Button
					className="blablablocks-popup-empty-state__button"
					variant="secondary"
					onClick={ () => setIsConfirmingSamples( true ) }
					isBusy={ isCreatingSamples }
					disabled={ isCreatingSamples }
				>
					{ __( 'Load Sample', 'blablablocks-popup' ) }
				</Button>
				{ hasTrashedPopups && (
					<Button
						className="blablablocks-popup-empty-state__button"
						variant="tertiary"
						onClick={ onViewTrash }
						disabled={ isCreatingSamples }
					>
						{ __( 'View Trash', 'blablablocks-popup' ) }
					</Button>
				) }
			</Flex>

			{ isConfirmingSamples && (
				<Modal
					title={ __( 'Load sample popups', 'blablablocks-popup' ) }
					size="medium"
					onRequestClose={ () => {
						if ( ! isCreatingSamples ) {
							setIsConfirmingSamples( false );
						}
					} }
					overlayClassName="dataviews-action-modal dataviews-action-modal__load-sample"
				>
					<div className="blablablocks-popup-action-modal">
						<p className="blablablocks-popup-action-modal__message">
							{ __(
								'This will create 5 draft sample popups so you can explore layouts, triggers, and rules.',
								'blablablocks-popup'
							) }
						</p>
						<Flex justify="flex-end" gap={ 2 }>
							<Button
								variant="tertiary"
								onClick={ () =>
									setIsConfirmingSamples( false )
								}
								disabled={ isCreatingSamples }
							>
								{ __( 'Cancel', 'blablablocks-popup' ) }
							</Button>
							<Button
								variant="primary"
								onClick={ handleConfirmSamples }
								isBusy={ isCreatingSamples }
								disabled={ isCreatingSamples }
							>
								{ __( 'Load Sample', 'blablablocks-popup' ) }
							</Button>
						</Flex>
					</div>
				</Modal>
			) }
		</div>
	);
}
