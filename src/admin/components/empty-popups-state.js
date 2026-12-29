/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { Button, Flex } from '@wordpress/components';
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
					{ __( 'Add Popup', 'blablablocks-popup' ) }
				</Button>
				<Button
					className="blablablocks-popup-empty-state__button"
					variant="secondary"
					onClick={ onCreateSamples }
					isBusy={ isCreatingSamples }
					disabled={ isCreatingSamples }
				>
					{ __( 'Add Sample Popups', 'blablablocks-popup' ) }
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
		</div>
	);
}
