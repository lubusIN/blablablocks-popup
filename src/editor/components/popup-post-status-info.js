/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { PluginPostStatusInfo } from '@wordpress/editor';
import { useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { SettingsModal } from '../../admin/components/settings-modal';
import { config, metaKey } from '../config/wordpress';
import { mergeSettings } from '../utils/settings';

/**
 * SlotFill button in the Document Status panel to configure triggers and targeting rules.
 */
export function PopupPostStatusInfo() {
	const postType = useSelect(
		( select ) => select( 'core/editor' ).getCurrentPostType(),
		[]
	);
	const postId = useSelect(
		( select ) => select( 'core/editor' ).getCurrentPostId(),
		[]
	);
	const title = useSelect(
		( select ) =>
			select( 'core/editor' ).getEditedPostAttribute( 'title' ) || '',
		[]
	);
	const meta = useSelect(
		( select ) =>
			select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {},
		[]
	);
	const { editPost } = useDispatch( 'core/editor' );
	const [ isModalOpen, setIsModalOpen ] = useState( false );

	const settings = useMemo(
		() => mergeSettings( meta[ metaKey ] ),
		[ meta ]
	);

	if ( postType !== config.postType ) {
		return null;
	}

	const popup = {
		id: postId,
		title,
		settings,
	};

	const handleSave = ( updatedSettings ) => {
		editPost( {
			meta: {
				...meta,
				[ metaKey ]: {
					...settings,
					...updatedSettings,
					layout: settings.layout,
					style: settings.style,
				},
			},
		} );
	};

	return (
		<>
			<PluginPostStatusInfo className="blablablocks-popup-post-status-info">
				<Button
					variant="secondary"
					className="blablablocks-popup-trigger-settings-button"
					onClick={ () => setIsModalOpen( true ) }
				>
					{ __( 'Triggers & rules', 'blablablocks-popup' ) }
				</Button>
			</PluginPostStatusInfo>
			{ isModalOpen && (
				<SettingsModal
					popup={ popup }
					initialTab="triggers"
					onClose={ () => setIsModalOpen( false ) }
					onSave={ handleSave }
				/>
			) }
		</>
	);
}
