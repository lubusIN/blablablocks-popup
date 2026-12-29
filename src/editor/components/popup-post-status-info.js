/**
 * WordPress dependencies
 */
import { Button } from '@wordpress/components';
import { useDispatch, useSelect } from '@wordpress/data';
import { PluginPostStatusInfo } from '@wordpress/editor';
import { Suspense, lazy, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/**
 * Internal dependencies
 */
import { PreviewPanel } from './preview-panel';
import { config, metaKey } from '../config/wordpress';
import { mergeSettings } from '../utils/settings';

const SettingsModal = lazy( () =>
	import(
		/* webpackChunkName: "settings-modal" */ '../../admin/components/settings-modal'
	).then( ( module ) => ( { default: module.SettingsModal } ) )
);

/**
 * SlotFill area in the Document Status panel for live preview controls and triggers/rules modal.
 *
 * @param {Object}   props                       Component properties.
 * @param {boolean}  props.previewEnabled        Whether live preview is enabled.
 * @param {string}   props.previewTarget         Selected preview content target.
 * @param {Function} props.onTogglePreview       Toggle handler for live preview.
 * @param {Function} props.onChangePreviewTarget Target change handler.
 * @param {Function} props.onResolvePreviewUrl   Callback with resolved preview URL.
 */
export function PopupPostStatusInfo( {
	previewEnabled,
	previewTarget,
	onTogglePreview,
	onChangePreviewTarget,
	onResolvePreviewUrl,
} ) {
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
				<PreviewPanel
					enabled={ previewEnabled }
					target={ previewTarget }
					onToggle={ onTogglePreview }
					onChangeTarget={ onChangePreviewTarget }
					onResolveUrl={ onResolvePreviewUrl }
				/>
				<Button
					variant="secondary"
					className="blablablocks-popup-trigger-settings-button"
					onClick={ () => setIsModalOpen( true ) }
				>
					{ __( 'Triggers & rules', 'blablablocks-popup' ) }
				</Button>
			</PluginPostStatusInfo>
			{ isModalOpen && (
				<Suspense fallback={ null }>
					<SettingsModal
						popup={ popup }
						initialTab="triggers"
						onClose={ () => setIsModalOpen( false ) }
						onSave={ handleSave }
					/>
				</Suspense>
			) }
		</>
	);
}
