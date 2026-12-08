/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { DataForm } from '@wordpress/dataviews';
import {
	Button,
	Dropdown,
	MenuGroup,
	MenuItem,
	Notice,
} from '@wordpress/components';
import { closeSmall, plus } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { popupSettingsFields } from './data-form-fields';

const TRIGGER_DEFINITIONS = [
	{
		id: 'pageLoad',
		label: __( 'On page load', 'blablablocks-popup' ),
		description: __(
			'Open automatically after the page loads.',
			'blablablocks-popup'
		),
		fields: [ 'pageLoadDelay' ],
	},
	{
		id: 'scroll',
		label: __( 'On scroll', 'blablablocks-popup' ),
		description: __(
			'Open when visitors scroll to a distance or target element.',
			'blablablocks-popup'
		),
		fields: [
			'scrollType',
			'scrollDirection',
			'scrollAmount',
			'scrollSelector',
		],
	},
	{
		id: 'click',
		label: __( 'On clicks', 'blablablocks-popup' ),
		description: __(
			'Open after visitor clicks anywhere on the page.',
			'blablablocks-popup'
		),
		fields: [ 'clickCount' ],
	},
	{
		id: 'inactivity',
		label: __( 'After inactivity', 'blablablocks-popup' ),
		description: __(
			'Open after visitor is inactive for a set time.',
			'blablablocks-popup'
		),
		fields: [ 'inactivitySeconds' ],
	},
	{
		id: 'exitIntent',
		label: __( 'On exit intent', 'blablablocks-popup' ),
		description: __(
			'Open when cursor moves outside the top viewport.',
			'blablablocks-popup'
		),
		fields: [],
	},
];

/**
 * Triggers settings panel using an add/remove trigger list.
 *
 * @param {Object}   root0          Component properties.
 * @param {Object}   root0.data     Flat settings form data.
 * @param {Function} root0.onChange Change handler for flat settings edits.
 */
export function TriggersPanel( { data, onChange } ) {
	const activeTriggers = TRIGGER_DEFINITIONS.filter(
		( trigger ) => !! data[ trigger.id ]
	);
	const availableTriggers = TRIGGER_DEFINITIONS.filter(
		( trigger ) => ! data[ trigger.id ]
	);
	const hasImmediatePageLoadConflict =
		!! data.pageLoad &&
		Number( data.pageLoadDelay || 0 ) === 0 &&
		activeTriggers.length > 1;

	return (
		<div className="blablablocks-popup-triggers-panel">
			<div className="blablablocks-popup-settings-section__header">
				<h3 className="blablablocks-popup-settings-section__title">
					{ __( 'Popup Triggers', 'blablablocks-popup' ) }
				</h3>
				<p className="blablablocks-popup-settings-section__description">
					{ __(
						'Choose what automatically opens this popup. Each trigger can fire once per page load.',
						'blablablocks-popup'
					) }
				</p>
			</div>

			{ hasImmediatePageLoadConflict && (
				<Notice status="warning" isDismissible={ false }>
					{ __(
						'On page load with a 0s delay opens immediately, so other triggers will not fire on the initial load. Increase the delay or remove On page load.',
						'blablablocks-popup'
					) }
				</Notice>
			) }

			{ activeTriggers.length === 0 ? (
				<div className="blablablocks-popup-triggers-empty">
					<p>
						{ __(
							'No automatic triggers added. This popup will only open via manual selectors configured in Advanced.',
							'blablablocks-popup'
						) }
					</p>
				</div>
			) : (
				<div className="blablablocks-popup-triggers-list">
					{ activeTriggers.map( ( trigger ) => (
						<div
							key={ trigger.id }
							className="blablablocks-popup-trigger-card"
						>
							<div className="blablablocks-popup-trigger-card__header">
								<div className="blablablocks-popup-trigger-card__heading">
									<h4 className="blablablocks-popup-trigger-card__title">
										{ trigger.label }
									</h4>
									<p className="blablablocks-popup-trigger-card__description">
										{ trigger.description }
									</p>
								</div>
								<Button
									icon={ closeSmall }
									size="small"
									label={ __(
										'Remove trigger',
										'blablablocks-popup'
									) }
									onClick={ () =>
										onChange( { [ trigger.id ]: false } )
									}
								/>
							</div>

							{ trigger.fields.length > 0 && (
								<div className="blablablocks-popup-trigger-card__body">
									<DataForm
										data={ data }
										fields={ popupSettingsFields }
										form={ {
											layout: {
												type: 'regular',
												labelPosition: 'top',
											},
											fields: trigger.fields,
										} }
										onChange={ onChange }
									/>
								</div>
							) }
						</div>
					) ) }
				</div>
			) }

			{ availableTriggers.length > 0 && (
				<div className="blablablocks-popup-triggers-actions">
					<Dropdown
						popoverProps={ { placement: 'bottom-start' } }
						renderToggle={ ( { isOpen, onToggle } ) => (
							<Button
								variant="secondary"
								icon={ plus }
								onClick={ onToggle }
								aria-expanded={ isOpen }
							>
								{ __( 'Add trigger', 'blablablocks-popup' ) }
							</Button>
						) }
						renderContent={ ( { onClose } ) => (
							<MenuGroup
								label={ __(
									'Available triggers',
									'blablablocks-popup'
								) }
							>
								{ availableTriggers.map( ( trigger ) => (
									<MenuItem
										key={ trigger.id }
										onClick={ () => {
											onChange( {
												[ trigger.id ]: true,
											} );
											onClose();
										} }
									>
										{ trigger.label }
									</MenuItem>
								) ) }
							</MenuGroup>
						) }
					/>
				</div>
			) }
		</div>
	);
}
