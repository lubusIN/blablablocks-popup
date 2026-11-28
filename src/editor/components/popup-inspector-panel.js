/* eslint-disable @wordpress/no-unsafe-wp-apis -- WordPress 6.9 has no stable color-gradient settings hook. */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useDispatch, useSelect } from '@wordpress/data';
import { PluginDocumentSettingPanel } from '@wordpress/editor';
import { __experimentalUseMultipleOriginColorsAndGradients as useMultipleOriginColorsAndGradients } from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import { AnimationPanel } from './animation-panel';
import { LayoutPanel } from './layout-panel';
import { StylePanel } from './style-panel';
import { config, metaKey } from '../config/wordpress';
import { SIDEBAR_NAME } from '../config/constants';
import { borderToLegacyValues } from '../utils/border';
import { getPositionValue, parsePositionValue } from '../utils/layout';
import { mergeSettings } from '../utils/settings';

/**
 * BlaBlaBlocks Popup block editor document settings panel.
 */
export function PopupInspectorPanel() {
	const postType = useSelect(
		( select ) => select( 'core/editor' ).getCurrentPostType(),
		[]
	);
	const meta = useSelect(
		( select ) =>
			select( 'core/editor' ).getEditedPostAttribute( 'meta' ) || {},
		[]
	);
	const { editPost } = useDispatch( 'core/editor' );
	const colorGradientSettings = useMultipleOriginColorsAndGradients();

	if ( postType !== config.postType ) {
		return null;
	}

	const settings = mergeSettings( meta[ metaKey ] );
	const layout = settings.layout;
	const style = settings.style;

	const updateGroup = ( group, key, value ) => {
		editPost( {
			meta: {
				...meta,
				[ metaKey ]: {
					...settings,
					[ group ]: {
						...settings[ group ],
						[ key ]: value,
					},
				},
			},
		} );
	};

	const updatePosition = ( value ) => {
		editPost( {
			meta: {
				...meta,
				[ metaKey ]: {
					...settings,
					layout: {
						...layout,
						...parsePositionValue( value ),
					},
				},
			},
		} );
	};

	const updateLayoutValues = ( values ) => {
		editPost( {
			meta: {
				...meta,
				[ metaKey ]: {
					...settings,
					layout: {
						...layout,
						...values,
					},
				},
			},
		} );
	};

	const updateStyleValues = ( values ) => {
		editPost( {
			meta: {
				...meta,
				[ metaKey ]: {
					...settings,
					style: {
						...style,
						...values,
					},
				},
			},
		} );
	};

	const updateBorder = ( value ) => {
		updateStyleValues( {
			border: value || {},
			...borderToLegacyValues( value, style ),
		} );
	};

	return (
		<PluginDocumentSettingPanel
			name={ SIDEBAR_NAME }
			title={ __( 'Settings', 'blablablocks-popup' ) }
			className="blablablocks-popup-editor-sidebar"
		>
			<LayoutPanel
				layout={ layout }
				position={ getPositionValue( layout ) }
				onChangeLayout={ ( key, value ) =>
					updateGroup( 'layout', key, value )
				}
				onChangePosition={ updatePosition }
				onResetLayout={ updateLayoutValues }
			/>
			<AnimationPanel
				layout={ layout }
				onChangeLayout={ ( key, value ) =>
					updateGroup( 'layout', key, value )
				}
				onResetLayout={ updateLayoutValues }
			/>
			<StylePanel
				layout={ layout }
				colorGradientSettings={ colorGradientSettings }
				style={ style }
				onChangeStyle={ ( key, value ) =>
					updateGroup( 'style', key, value )
				}
				onChangeStyleValues={ updateStyleValues }
				onChangeBorder={ updateBorder }
			/>
		</PluginDocumentSettingPanel>
	);
}
