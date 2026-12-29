/**
 * WordPress dependencies
 */
import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { DataForm } from '@wordpress/dataviews';
import { useRef, useState } from '@wordpress/element';
import { Button, Flex, Modal, Notice, TabPanel } from '@wordpress/components';

/**
 * Internal dependencies
 */
import { popupSettingsFields } from './data-form-fields';
import { TriggersPanel } from './triggers-panel';
import { REST_POPUPS_PATH } from '../config/constants';
import {
	flattenSettings,
	settingsTabs,
	unflattenSettings,
} from '../config/settings';

/**
 * Behavior settings modal opened from the DataViews table or block editor.
 * @param {Object}   root0            Component properties.
 * @param {Object}   root0.popup      Popup record.
 * @param {string}   root0.initialTab Optional initial tab id.
 * @param {Function} root0.onClose    Close callback.
 * @param {Function} root0.onSaved    Save callback when using REST API.
 * @param {Function} root0.onSave     Optional custom save callback (e.g. editor post meta).
 */
export function SettingsModal( {
	popup,
	initialTab,
	onClose,
	onSaved,
	onSave,
} ) {
	const [ data, setData ] = useState( flattenSettings( popup?.settings ) );
	const dataRef = useRef( data );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ error, setError ] = useState( '' );
	const layoutRef = useRef();

	const handleTabSelect = () => {
		if ( layoutRef.current ) {
			const modalContent = layoutRef.current.closest(
				'.components-modal__content'
			);
			if ( modalContent ) {
				modalContent.scrollTop = 0;
			}
		}
	};
	const tabs = settingsTabs.map( ( tab ) => ( {
		name: tab.id,
		title: tab.label,
	} ) );

	const updateData = ( edits ) => {
		const next = { ...dataRef.current, ...edits };
		dataRef.current = next;
		setData( next );
		if ( onSave ) {
			onSave( unflattenSettings( next ) );
		}
	};

	const save = async () => {
		setIsSaving( true );
		setError( '' );

		try {
			const unflattened = unflattenSettings( dataRef.current );

			if ( onSave ) {
				await onSave( unflattened );
				if ( onClose ) {
					onClose();
				}
				return;
			}

			const result = await apiFetch( {
				path: `${ REST_POPUPS_PATH }/${ popup.id }`,
				method: 'PUT',
				data: {
					settings: unflattened,
				},
			} );
			onSaved( result );
		} catch ( apiError ) {
			setError(
				apiError?.message ||
					__(
						'The popup settings could not be saved.',
						'blablablocks-popup'
					)
			);
		} finally {
			setIsSaving( false );
		}
	};

	let modalTitle = __( 'Popup Settings', 'blablablocks-popup' );
	if ( onSave ) {
		modalTitle = __( 'Triggers & rules', 'blablablocks-popup' );
	} else if ( popup?.title ) {
		modalTitle = sprintf(
			/* translators: %s: Popup title. */
			__( 'Settings: %s', 'blablablocks-popup' ),
			popup.title
		);
	}

	return (
		<Modal
			title={ modalTitle }
			onRequestClose={ onClose }
			className={ `blablablocks-popup-settings-modal${
				onSave ? ' blablablocks-popup-settings-modal--editor' : ''
			}` }
		>
			{ error && (
				<Notice status="error" isDismissible={ false }>
					{ error }
				</Notice>
			) }
			<TabPanel
				ref={ layoutRef }
				className="blablablocks-popup-settings-layout"
				tabs={ tabs }
				initialTabName={ initialTab || settingsTabs[ 0 ].id }
				orientation="vertical"
				onSelect={ handleTabSelect }
			>
				{ ( selectedTab ) => {
					const tab =
						settingsTabs.find(
							( candidate ) => candidate.id === selectedTab.name
						) || settingsTabs[ 0 ];

					const renderTabContent = () => {
						if ( tab.id === 'triggers' ) {
							return (
								<TriggersPanel
									data={ data }
									onChange={ updateData }
								/>
							);
						}

						if ( tab.sections ) {
							return (
								<div className="blablablocks-popup-settings-sections">
									{ tab.sections.map( ( section ) => {
										if (
											typeof section.isVisible ===
												'function' &&
											! section.isVisible( data )
										) {
											return null;
										}

										return (
											<div
												key={ section.id }
												className="blablablocks-popup-settings-section"
											>
												{ ( section.title ||
													section.description ) && (
													<div className="blablablocks-popup-settings-section__header">
														{ section.title && (
															<h3 className="blablablocks-popup-settings-section__title">
																{
																	section.title
																}
															</h3>
														) }
														{ section.description && (
															<p className="blablablocks-popup-settings-section__description">
																{
																	section.description
																}
															</p>
														) }
													</div>
												) }
												<DataForm
													data={ data }
													fields={
														popupSettingsFields
													}
													form={ {
														layout: {
															type: 'regular',
															labelPosition:
																'top',
														},
														fields: section.fields,
													} }
													onChange={ updateData }
												/>
											</div>
										);
									} ) }
								</div>
							);
						}

						return (
							<DataForm
								data={ data }
								fields={ popupSettingsFields }
								form={ {
									layout: {
										type: 'regular',
										labelPosition: 'top',
									},
									fields: tab.fields,
								} }
								onChange={ updateData }
							/>
						);
					};

					return (
						<section className="blablablocks-popup-settings-panel">
							{ renderTabContent() }
						</section>
					);
				} }
			</TabPanel>
			{ ! onSave && (
				<Flex
					className="blablablocks-popup-modal-actions"
					justify="flex-end"
				>
					<Button
						variant="primary"
						onClick={ save }
						isBusy={ isSaving }
						disabled={ isSaving }
					>
						{ __( 'Save', 'blablablocks-popup' ) }
					</Button>
				</Flex>
			) }
		</Modal>
	);
}
