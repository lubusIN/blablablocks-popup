/**
 * WordPress dependencies
 */
import { Fragment, useCallback, useState } from '@wordpress/element';
import { registerPlugin } from '@wordpress/plugins';

/**
 * Internal dependencies
 */
import {
	PREVIEW_ENABLED_STORAGE_KEY,
	PREVIEW_TARGET_HOME,
	PREVIEW_TARGET_STORAGE_KEY,
	SIDEBAR_PLUGIN_NAME,
} from './config/constants';
import { homeUrl } from './config/wordpress';
import { CanvasPreview } from './components/canvas-preview';
import { PopupInspectorPanel } from './components/popup-inspector-panel';
import { PopupPostStatusInfo } from './components/popup-post-status-info';
import { VariationChooserModal } from './components/variation-chooser-modal';
import {
	readStoredBoolean,
	readStoredString,
	writeStoredValue,
} from './utils/canvas-preview';
import { popupIcon } from '../shared/icons';

function PopupEditorPlugin() {
	const [ previewEnabled, setPreviewEnabled ] = useState( () =>
		readStoredBoolean( PREVIEW_ENABLED_STORAGE_KEY, true )
	);
	const [ previewTarget, setPreviewTarget ] = useState( () =>
		readStoredString( PREVIEW_TARGET_STORAGE_KEY, PREVIEW_TARGET_HOME )
	);
	const [ previewUrl, setPreviewUrl ] = useState( homeUrl );

	const handleTogglePreview = useCallback( ( value ) => {
		const nextValue = !! value;
		setPreviewEnabled( nextValue );
		writeStoredValue( PREVIEW_ENABLED_STORAGE_KEY, String( nextValue ) );
	}, [] );

	const handleChangePreviewTarget = useCallback( ( value ) => {
		const nextTarget = value || PREVIEW_TARGET_HOME;
		setPreviewTarget( nextTarget );
		writeStoredValue( PREVIEW_TARGET_STORAGE_KEY, nextTarget );
	}, [] );

	return (
		<Fragment>
			<CanvasPreview
				enabled={ previewEnabled }
				previewUrl={ previewUrl }
			/>
			<PopupInspectorPanel />
			<PopupPostStatusInfo
				previewEnabled={ previewEnabled }
				previewTarget={ previewTarget }
				onTogglePreview={ handleTogglePreview }
				onChangePreviewTarget={ handleChangePreviewTarget }
				onResolvePreviewUrl={ setPreviewUrl }
			/>
			<VariationChooserModal />
		</Fragment>
	);
}

/**
 * Register the BlaBlaBlocks Popup editor plugin.
 */
registerPlugin( SIDEBAR_PLUGIN_NAME, {
	icon: popupIcon,
	render: PopupEditorPlugin,
} );
