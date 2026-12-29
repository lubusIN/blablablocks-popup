/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import {
	Button,
	CheckboxControl,
	DateTimePicker,
	Notice,
	RadioControl,
	SelectControl,
	TextControl,
} from '@wordpress/components';
import { dateI18n, getDate, getSettings } from '@wordpress/date';
import { DataForm } from '@wordpress/dataviews';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { Icon } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { AuthorCell, StatusBadge } from './table-cells';
import { popupIcon } from '../../shared/icons';
import { config } from '../config/wordpress';
import { getPopupTitle } from '../utils/view';

const QUICK_EDIT_FORM = {
	layout: {
		type: 'panel',
		labelPosition: 'side',
	},
	fields: [ 'title', 'status', 'slug', 'date', 'authorId' ],
};

const CORE_STATUS_OPTIONS = [
	{
		value: 'draft',
		label: __( 'Draft', 'blablablocks-popup' ),
		description: __( 'Not ready to publish.', 'blablablocks-popup' ),
	},
	{
		value: 'future',
		label: __( 'Scheduled', 'blablablocks-popup' ),
		description: __(
			'Publish automatically on a chosen date.',
			'blablablocks-popup'
		),
	},
	{
		value: 'pending',
		label: __( 'Pending Review', 'blablablocks-popup' ),
		description: __(
			'Waiting for review before publishing.',
			'blablablocks-popup'
		),
	},
	{
		value: 'private',
		label: __( 'Private', 'blablablocks-popup' ),
		description: __(
			'Only visible to site admins and editors.',
			'blablablocks-popup'
		),
	},
	{
		value: 'publish',
		label: __( 'Published', 'blablablocks-popup' ),
		description: __( 'Visible to everyone.', 'blablablocks-popup' ),
	},
];

const getJustifyContent = ( horizontal ) => {
	if ( horizontal === 'left' ) {
		return 'flex-start';
	}
	if ( horizontal === 'right' ) {
		return 'flex-end';
	}
	return 'center';
};

const getAlignItems = ( vertical ) => {
	if ( vertical === 'top' ) {
		return 'flex-start';
	}
	if ( vertical === 'bottom' ) {
		return 'flex-end';
	}
	return 'center';
};

const buildDraft = ( popup ) => ( {
	title: popup?.title || '',
	status: popup?.status || 'draft',
	password: popup?.password || '',
	slug: popup?.slug || '',
	date: popup?.dateLocal || '',
	authorId: popup?.authorId ? String( popup.authorId ) : '',
} );

const formatDateSummary = ( dateLocal, fallback ) => {
	if ( ! dateLocal ) {
		return fallback || __( 'Not set', 'blablablocks-popup' );
	}

	try {
		const dateSettings = getSettings();
		const format =
			dateSettings?.formats?.datetimeAbbreviated ||
			dateSettings?.formats?.datetime ||
			'M j, Y g:i a';
		return dateI18n( format, getDate( dateLocal ) );
	} catch {
		return fallback || dateLocal;
	}
};

const toLocalDateInput = ( value ) => {
	if ( ! value ) {
		return '';
	}

	try {
		return dateI18n( 'Y-m-d\\TH:i', getDate( value ) );
	} catch {
		return '';
	}
};

function StatusControl( { data, statusOptions, onChange } ) {
	const [ showPassword, setShowPassword ] = useState( !! data.password );
	const dateSettings = getSettings();
	const timeFormat = dateSettings?.formats?.time || '';
	const is12Hour = /a(?!\\)/i.test( timeFormat );

	const handleTogglePassword = ( checked ) => {
		setShowPassword( checked );
		if ( ! checked ) {
			onChange( { password: '' } );
		}
	};

	return (
		<div className="blablablocks-popup-quick-view__status-control">
			<RadioControl
				className="blablablocks-popup-quick-view__status-radios"
				label={ __( 'Status', 'blablablocks-popup' ) }
				hideLabelFromVision
				selected={ data.status || 'draft' }
				options={ statusOptions }
				onChange={ ( value ) => onChange( { status: value } ) }
			/>
			{ data.status === 'future' && (
				<div className="blablablocks-popup-quick-view__status-section">
					<DateTimePicker
						currentDate={ data.date || undefined }
						onChange={ ( value ) =>
							onChange( { date: toLocalDateInput( value ) } )
						}
						is12Hour={ is12Hour }
					/>
				</div>
			) }
			{ data.status !== 'private' && (
				<div className="blablablocks-popup-quick-view__status-section">
					<CheckboxControl
						__nextHasNoMarginBottom
						label={ __(
							'Password protected',
							'blablablocks-popup'
						) }
						help={ __(
							'Only visible to those who know the password',
							'blablablocks-popup'
						) }
						checked={ showPassword }
						onChange={ handleTogglePassword }
					/>
					{ showPassword && (
						<div className="blablablocks-popup-quick-view__password-input">
							<TextControl
								__next40pxDefaultSize
								__nextHasNoMarginBottom
								label={ __( 'Password', 'blablablocks-popup' ) }
								placeholder={ __(
									'Use a secure password',
									'blablablocks-popup'
								) }
								value={ data.password || '' }
								maxLength={ 255 }
								onChange={ ( value ) =>
									onChange( { password: value } )
								}
							/>
						</div>
					) }
				</div>
			) }
		</div>
	);
}

function PopupPreviewCard( { popup } ) {
	const layout = popup?.settings?.layout || {};
	const style = popup?.settings?.style || {};
	const hasOverlay = !! layout.overlay;
	const isFullWidth = layout.width === '100%';

	const previewInner = (
		<div
			className="blablablocks-popup-quick-view__preview-canvas"
			style={ {
				background: hasOverlay
					? style.overlayBackground || 'rgba(0,0,0,0.08)'
					: '#f6f7f7',
				justifyContent: getJustifyContent( layout.horizontal ),
				alignItems: getAlignItems( layout.vertical ),
			} }
		>
			<span
				className={ `blablablocks-popup-quick-view__preview-box${
					isFullWidth ? ' is-bar' : ''
				}` }
				style={ {
					background: style.popupBackground || '#fff',
				} }
			/>
		</div>
	);

	if ( popup?.status === 'trash' || ! popup?.editUrl ) {
		return previewInner;
	}

	return (
		<a
			href={ popup.editUrl }
			className="blablablocks-popup-quick-view__preview-link"
			aria-label={ __( 'Edit popup design', 'blablablocks-popup' ) }
		>
			{ previewInner }
		</a>
	);
}

/**
 * Site Editor-style slide-in Quick Edit drawer.
 * Core post fields edit inline; Triggers, Conditions, and Devices open the
 * corresponding tab in SettingsModal.
 *
 * @param {Object}   props                 Component properties.
 * @param {Object}   props.popup           Selected popup record.
 * @param {boolean}  [props.disableEscape] Whether Escape handling is temporarily disabled.
 * @param {Function} props.onClose         Close drawer callback.
 * @param {Function} props.onUpdate        Persist inline edits callback.
 * @param {Function} props.onOpenSettings  Open full settings modal callback (popup, tabId).
 */
export function QuickViewPanel( {
	popup,
	disableEscape = false,
	onClose,
	onUpdate,
	onOpenSettings,
} ) {
	const [ isVisible, setIsVisible ] = useState( false );
	const [ isClosing, setIsClosing ] = useState( false );
	const closeTimerRef = useRef( null );
	const [ authors, setAuthors ] = useState( [] );
	const [ draft, setDraft ] = useState( () => buildDraft( popup ) );
	const [ isSaving, setIsSaving ] = useState( false );
	const [ error, setError ] = useState( '' );

	useEffect( () => {
		const frame = window.requestAnimationFrame( () => {
			setIsVisible( true );
		} );

		return () => {
			window.cancelAnimationFrame( frame );
			if ( closeTimerRef.current ) {
				window.clearTimeout( closeTimerRef.current );
			}
		};
	}, [] );

	useEffect( () => {
		let isMounted = true;

		apiFetch( {
			path: '/wp/v2/users?per_page=100&_fields=id,name,avatar_urls',
		} )
			.then( ( users ) => {
				if ( isMounted && Array.isArray( users ) ) {
					setAuthors(
						users.map( ( user ) => ( {
							value: String( user.id ),
							label: user.name,
							avatarUrl: user.avatar_urls?.[ 48 ] || '',
						} ) )
					);
				}
			} )
			.catch( () => {
				// Fallback to the popup's current author when user listing is unavailable.
			} );

		return () => {
			isMounted = false;
		};
	}, [] );

	useEffect( () => {
		setDraft( buildDraft( popup ) );
		setError( '' );
	}, [ popup ] );

	const requestClose = () => {
		if ( isClosing ) {
			return;
		}
		setIsClosing( true );
		setIsVisible( false );
		closeTimerRef.current = window.setTimeout( () => {
			onClose();
		}, 240 );
	};

	useEffect( () => {
		if ( disableEscape ) {
			return undefined;
		}

		const handleKeyDown = ( event ) => {
			if ( event.key === 'Escape' ) {
				requestClose();
			}
		};

		window.addEventListener( 'keydown', handleKeyDown );
		return () => window.removeEventListener( 'keydown', handleKeyDown );
	} );

	const authorOptions = useMemo( () => {
		const list = [ ...authors ];
		const currentId = popup?.authorId ? String( popup.authorId ) : '';

		if (
			currentId &&
			! list.some( ( item ) => item.value === currentId )
		) {
			list.unshift( {
				value: currentId,
				label:
					popup.authorName || __( 'Unknown', 'blablablocks-popup' ),
				avatarUrl: popup.authorAvatarUrl || '',
			} );
		}

		return list;
	}, [
		authors,
		popup?.authorAvatarUrl,
		popup?.authorId,
		popup?.authorName,
	] );

	const fields = useMemo( () => {
		const authorById = new Map(
			authorOptions.map( ( item ) => [ item.value, item ] )
		);
		const statusOptions = CORE_STATUS_OPTIONS.map( ( option ) => ( {
			...option,
			label: config.statuses?.[ option.value ] || option.label,
		} ) );

		return [
			{
				id: 'title',
				type: 'text',
				label: __( 'Title', 'blablablocks-popup' ),
				Edit: ( { data, field, onChange } ) => (
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ field.label }
						hideLabelFromVision
						value={ data.title || '' }
						onChange={ ( value ) => onChange( { title: value } ) }
					/>
				),
			},
			{
				id: 'status',
				type: 'text',
				label: __( 'Status', 'blablablocks-popup' ),
				elements: statusOptions,
				Edit: ( { data, onChange } ) => (
					<StatusControl
						data={ data }
						statusOptions={ statusOptions }
						onChange={ onChange }
					/>
				),
				render: ( { item } ) => <StatusBadge item={ item } />,
			},
			{
				id: 'slug',
				type: 'text',
				label: __( 'Slug', 'blablablocks-popup' ),
				Edit: ( { data, field, onChange } ) => (
					<TextControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ field.label }
						hideLabelFromVision
						value={ data.slug || '' }
						onChange={ ( value ) => onChange( { slug: value } ) }
					/>
				),
			},
			{
				id: 'date',
				type: 'text',
				label: __( 'Date', 'blablablocks-popup' ),
				Edit: ( { data, onChange } ) => {
					const dateSettings = getSettings();
					const timeFormat = dateSettings?.formats?.time || '';
					const is12Hour = /a(?!\\)/i.test( timeFormat );

					return (
						<DateTimePicker
							currentDate={ data.date || undefined }
							onChange={ ( value ) =>
								onChange( { date: toLocalDateInput( value ) } )
							}
							is12Hour={ is12Hour }
						/>
					);
				},
				render: ( { item } ) => (
					<span>
						{ formatDateSummary( item.date, popup?.dateFormatted ) }
					</span>
				),
			},
			{
				id: 'authorId',
				type: 'text',
				label: __( 'Author', 'blablablocks-popup' ),
				elements: authorOptions,
				Edit: ( { data, field, onChange } ) => (
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ field.label }
						hideLabelFromVision
						value={ data.authorId || '' }
						options={ authorOptions.map( ( { value, label } ) => ( {
							value,
							label,
						} ) ) }
						onChange={ ( value ) =>
							onChange( { authorId: value } )
						}
					/>
				),
				render: ( { item } ) => {
					const selectedAuthor = authorById.get( item.authorId );
					return (
						<AuthorCell
							item={ {
								authorName:
									selectedAuthor?.label || popup?.authorName,
								authorAvatarUrl:
									selectedAuthor?.avatarUrl ||
									( item.authorId ===
									String( popup?.authorId )
										? popup?.authorAvatarUrl
										: '' ),
							} }
						/>
					);
				},
			},
		];
	}, [
		authorOptions,
		popup?.authorAvatarUrl,
		popup?.authorId,
		popup?.authorName,
		popup?.dateFormatted,
	] );

	if ( ! popup ) {
		return null;
	}

	const isTrashed = popup.status === 'trash';
	const isDirty =
		draft.title !== ( popup.title || '' ) ||
		draft.status !== popup.status ||
		draft.password !== ( popup.password || '' ) ||
		draft.slug !== ( popup.slug || '' ) ||
		( draft.date && draft.date !== ( popup.dateLocal || '' ) ) ||
		( draft.authorId &&
			Number( draft.authorId ) !== Number( popup.authorId ) );

	const handleDone = async () => {
		if ( isTrashed || ! isDirty ) {
			requestClose();
			return;
		}

		const trimmedTitle = draft.title.trim();
		if ( ! trimmedTitle ) {
			setError(
				__( 'A popup title is required.', 'blablablocks-popup' )
			);
			return;
		}

		const payload = {
			title: trimmedTitle,
			status: draft.status,
			password: draft.status === 'private' ? '' : draft.password,
			slug: draft.slug.trim(),
		};

		if ( draft.date && draft.date !== ( popup.dateLocal || '' ) ) {
			payload.date = draft.date;
		}

		if (
			draft.authorId &&
			Number( draft.authorId ) !== Number( popup.authorId )
		) {
			payload.author = Number( draft.authorId );
		}

		setIsSaving( true );
		setError( '' );

		try {
			await onUpdate( popup, payload );
			requestClose();
		} catch ( apiError ) {
			setError(
				apiError?.message ||
					__( 'Could not save popup changes.', 'blablablocks-popup' )
			);
		} finally {
			setIsSaving( false );
		}
	};

	const settingsRows = [
		{
			id: 'triggers',
			label: __( 'Triggers', 'blablablocks-popup' ),
			value: popup.triggersSummary,
			tab: 'triggers',
		},
		{
			id: 'conditions',
			label: __( 'Conditions', 'blablablocks-popup' ),
			value: popup.conditionsSummary,
			tab: 'conditions',
		},
		{
			id: 'devices',
			label: __( 'Devices', 'blablablocks-popup' ),
			value: popup.devicesSummary,
			tab: 'rules',
		},
	];

	const stateClass = isVisible ? ' is-open' : '';

	return (
		<div
			className={ `blablablocks-popup-quick-view-backdrop${ stateClass }` }
			onClick={ ( event ) => {
				if ( event.target === event.currentTarget ) {
					requestClose();
				}
			} }
			role="presentation"
		>
			<aside
				className={ `blablablocks-popup-quick-view${ stateClass }` }
				aria-label={ __( 'Quick Edit', 'blablablocks-popup' ) }
				role="dialog"
			>
				<div className="blablablocks-popup-quick-view__body">
					<div className="blablablocks-popup-quick-view__header">
						<span
							className="blablablocks-popup-quick-view__icon"
							aria-hidden="true"
						>
							<Icon icon={ popupIcon } size={ 20 } />
						</span>
						<h2 className="blablablocks-popup-quick-view__title">
							{ getPopupTitle( popup ) }
						</h2>
					</div>

					{ error && (
						<Notice status="error" isDismissible={ false }>
							{ error }
						</Notice>
					) }

					<div className="blablablocks-popup-quick-view__preview">
						<div className="blablablocks-popup-quick-view__preview-label">
							{ __( 'Preview', 'blablablocks-popup' ) }
						</div>
						<PopupPreviewCard popup={ popup } />
					</div>

					<div className="blablablocks-popup-quick-view__rows">
						{ ! isTrashed ? (
							<DataForm
								data={ draft }
								fields={ fields }
								form={ QUICK_EDIT_FORM }
								onChange={ ( edits ) =>
									setDraft( ( current ) => ( {
										...current,
										...edits,
									} ) )
								}
							/>
						) : (
							<div className="blablablocks-popup-quick-view__meta-row">
								<div className="blablablocks-popup-quick-view__meta-label">
									{ __( 'Status', 'blablablocks-popup' ) }
								</div>
								<div className="blablablocks-popup-quick-view__meta-value">
									<StatusBadge item={ popup } />
								</div>
							</div>
						) }

						{ settingsRows.map( ( row ) => (
							<div
								key={ row.id }
								className="blablablocks-popup-quick-view__meta-row"
							>
								<div className="blablablocks-popup-quick-view__meta-label">
									{ row.label }
								</div>
								<div className="blablablocks-popup-quick-view__meta-value">
									{ isTrashed ? (
										row.value
									) : (
										<Button
											variant="link"
											className="blablablocks-popup-quick-view__row-link"
											onClick={ () =>
												onOpenSettings( popup, row.tab )
											}
										>
											{ row.value }
										</Button>
									) }
								</div>
							</div>
						) ) }
					</div>
				</div>

				<div className="blablablocks-popup-quick-view__footer">
					<Button
						__next40pxDefaultSize
						variant="secondary"
						onClick={ requestClose }
						disabled={ isSaving }
					>
						{ __( 'Cancel', 'blablablocks-popup' ) }
					</Button>
					<Button
						__next40pxDefaultSize
						variant="primary"
						isBusy={ isSaving }
						disabled={ isSaving }
						onClick={ handleDone }
					>
						{ __( 'Done', 'blablablocks-popup' ) }
					</Button>
				</div>
			</aside>
		</div>
	);
}
