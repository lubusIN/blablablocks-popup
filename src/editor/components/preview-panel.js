/* eslint-disable @wordpress/no-unsafe-wp-apis */

/**
 * WordPress dependencies
 */
import { decodeEntities } from '@wordpress/html-entities';
import { __ } from '@wordpress/i18n';
import {
	Button,
	ComboboxControl,
	Popover,
	RadioControl,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { closeSmall, pencil } from '@wordpress/icons';

/**
 * Internal dependencies
 */
import { PREVIEW_TARGET_HOME } from '../config/constants';
import { homeUrl } from '../config/wordpress';

const PREVIEW_MODE_NONE = 'none';

const parseTarget = ( target ) => {
	if ( ! target || target === PREVIEW_TARGET_HOME ) {
		return { type: PREVIEW_TARGET_HOME, id: 0 };
	}

	const match = String( target ).match( /^(page|post):(\d+)$/ );
	if ( match ) {
		return { type: match[ 1 ], id: Number( match[ 2 ] ) };
	}

	return { type: PREVIEW_TARGET_HOME, id: 0 };
};

const getRecordTitle = ( record ) => {
	const raw = record?.title?.rendered || record?.title?.raw || '';

	if ( ! raw ) {
		return record?.id ? `#${ record.id }` : '';
	}

	return decodeEntities( String( raw ).replace( /<[^>]*>/g, '' ) ) || raw;
};

/**
 * WordPress Status-style live preview row with a popover to choose the preview backdrop.
 *
 * @param {Object}   props                Component properties.
 * @param {boolean}  props.enabled        Whether the live background iframe is enabled.
 * @param {string}   props.target         Selected preview target key.
 * @param {Function} props.onToggle       Toggle handler for live preview.
 * @param {Function} props.onChangeTarget Handler for changing preview content target.
 * @param {Function} props.onResolveUrl   Callback invoked with the resolved preview URL.
 * @return {Element} Popup preview control row.
 */
export function PreviewPanel( {
	enabled,
	target,
	onToggle,
	onChangeTarget,
	onResolveUrl,
} ) {
	const parsed = useMemo( () => parseTarget( target ), [ target ] );
	const currentMode = enabled ? parsed.type : PREVIEW_MODE_NONE;
	const [ isOpen, setIsOpen ] = useState( false );
	const [ anchor, setAnchor ] = useState( null );
	const [ activeMode, setActiveMode ] = useState( currentMode );
	const [ searchInput, setSearchInput ] = useState( '' );
	const [ debouncedSearch, setDebouncedSearch ] = useState( '' );

	useEffect( () => {
		setActiveMode( currentMode );
	}, [ currentMode ] );

	useEffect( () => {
		const timer = window.setTimeout( () => {
			setDebouncedSearch( searchInput.trim() );
		}, 250 );

		return () => window.clearTimeout( timer );
	}, [ searchInput ] );

	const isSearchableType = activeMode === 'page' || activeMode === 'post';

	const selectedRecord = useSelect(
		( select ) => {
			if ( parsed.type !== 'page' && parsed.type !== 'post' ) {
				return null;
			}

			return select( 'core' ).getEntityRecord(
				'postType',
				parsed.type,
				parsed.id,
				{ _fields: [ 'id', 'title', 'link' ] }
			);
		},
		[ parsed.type, parsed.id ]
	);

	const { records, isLoading } = useSelect(
		( select ) => {
			if ( ! isOpen || ! isSearchableType ) {
				return { records: [], isLoading: false };
			}

			const query = {
				per_page: 20,
				status: 'publish',
				orderby: debouncedSearch ? 'relevance' : 'date',
				order: 'desc',
				_fields: [ 'id', 'title', 'link' ],
			};

			if ( debouncedSearch ) {
				query.search = debouncedSearch;
			}

			const results = select( 'core' ).getEntityRecords(
				'postType',
				activeMode,
				query
			);

			return {
				records: results || [],
				isLoading: results === null,
			};
		},
		[ activeMode, debouncedSearch, isOpen, isSearchableType ]
	);

	const resolvedUrl = useMemo( () => {
		if ( parsed.type === PREVIEW_TARGET_HOME ) {
			return homeUrl;
		}

		return selectedRecord?.link || homeUrl;
	}, [ parsed.type, selectedRecord ] );

	useEffect( () => {
		onResolveUrl( resolvedUrl );
	}, [ onResolveUrl, resolvedUrl ] );

	const radioOptions = useMemo(
		() => [
			{
				value: PREVIEW_MODE_NONE,
				label: __( 'None', 'blablablocks-popup' ),
				description: __(
					'Show popup on a plain canvas.',
					'blablablocks-popup'
				),
			},
			{
				value: PREVIEW_TARGET_HOME,
				label: __( 'Homepage', 'blablablocks-popup' ),
				description: __(
					'Preview over your site homepage.',
					'blablablocks-popup'
				),
			},
			{
				value: 'page',
				label: __( 'Page', 'blablablocks-popup' ),
				description: __(
					'Preview over a specific page.',
					'blablablocks-popup'
				),
			},
			{
				value: 'post',
				label: __( 'Post', 'blablablocks-popup' ),
				description: __(
					'Preview over a specific post.',
					'blablablocks-popup'
				),
			},
		],
		[]
	);

	const options = useMemo( () => {
		const list = records.map( ( record ) => ( {
			value: `${ activeMode }:${ record.id }`,
			label: getRecordTitle( record ),
		} ) );

		if (
			selectedRecord &&
			parsed.type === activeMode &&
			! list.some( ( item ) => item.value === target )
		) {
			list.unshift( {
				value: target,
				label: getRecordTitle( selectedRecord ),
			} );
		}

		return list;
	}, [ activeMode, parsed.type, records, selectedRecord, target ] );

	const summaryLabel = useMemo( () => {
		if ( ! enabled ) {
			return __( 'None', 'blablablocks-popup' );
		}

		if ( parsed.type === PREVIEW_TARGET_HOME ) {
			return __( 'Homepage', 'blablablocks-popup' );
		}

		if ( selectedRecord ) {
			return getRecordTitle( selectedRecord );
		}

		return parsed.type === 'page'
			? __( 'Page', 'blablablocks-popup' )
			: __( 'Post', 'blablablocks-popup' );
	}, [ enabled, parsed.type, selectedRecord ] );

	const handleModeChange = ( nextMode ) => {
		setActiveMode( nextMode );
		setSearchInput( '' );
		setDebouncedSearch( '' );

		if ( nextMode === PREVIEW_MODE_NONE ) {
			onToggle( false );
			return;
		}

		onToggle( true );

		if ( nextMode === PREVIEW_TARGET_HOME ) {
			onChangeTarget( PREVIEW_TARGET_HOME );
		}
	};

	const handleSelectRecord = ( value ) => {
		if ( value ) {
			onToggle( true );
			onChangeTarget( value );
		}
	};

	const handleTogglePopover = () => {
		setIsOpen( ( open ) => ! open );
	};

	const handleRowKeyDown = ( event ) => {
		if ( event.key === 'Enter' || event.key === ' ' ) {
			event.preventDefault();
			handleTogglePopover();
		}
	};

	const handleFocusOutside = ( event ) => {
		const targetNode = event.relatedTarget;
		if ( anchor && targetNode && anchor.contains( targetNode ) ) {
			return;
		}
		setIsOpen( false );
	};

	return (
		<>
			<div
				ref={ setAnchor }
				role="button"
				tabIndex={ 0 }
				aria-expanded={ isOpen }
				onClick={ handleTogglePopover }
				onKeyDown={ handleRowKeyDown }
				className={ `editor-post-panel__row blablablocks-popup-preview-row${
					isOpen ? ' is-open' : ''
				}` }
			>
				<div className="editor-post-panel__row-label blablablocks-popup-preview-row__label">
					{ __( 'Preview', 'blablablocks-popup' ) }
				</div>
				<div className="editor-post-panel__row-control blablablocks-popup-preview-row__control">
					<span className="blablablocks-popup-preview-row__value">
						{ summaryLabel }
					</span>
					<Button
						icon={ pencil }
						iconSize={ 24 }
						size="small"
						variant="tertiary"
						label={ __( 'Edit preview', 'blablablocks-popup' ) }
						showTooltip
						className="blablablocks-popup-preview-row__edit"
						aria-expanded={ isOpen }
						onClick={ ( event ) => {
							event.stopPropagation();
							handleTogglePopover();
						} }
					/>
				</div>
			</div>
			{ isOpen && (
				<Popover
					anchor={ anchor }
					placement="left-start"
					offset={ 36 }
					shift
					onClose={ () => setIsOpen( false ) }
					onFocusOutside={ handleFocusOutside }
					className="blablablocks-popup-preview-popover"
				>
					<div
						className="blablablocks-popup-preview-popover__content"
						onClick={ ( event ) => event.stopPropagation() }
						onKeyDown={ ( event ) => event.stopPropagation() }
						role="presentation"
					>
						<div className="blablablocks-popup-preview-popover__header">
							<h3 className="blablablocks-popup-preview-popover__title">
								{ __( 'Preview', 'blablablocks-popup' ) }
							</h3>
							<Button
								icon={ closeSmall }
								size="small"
								label={ __( 'Close', 'blablablocks-popup' ) }
								onClick={ () => setIsOpen( false ) }
							/>
						</div>
						<RadioControl
							className="blablablocks-popup-preview-popover__radios"
							selected={ activeMode }
							options={ radioOptions }
							onChange={ handleModeChange }
						/>
						{ isSearchableType && (
							<div className="blablablocks-popup-preview-popover__select">
								<ComboboxControl
									__next40pxDefaultSize
									__nextHasNoMarginBottom
									label={
										activeMode === 'page'
											? __(
													'Select page',
													'blablablocks-popup'
											  )
											: __(
													'Select post',
													'blablablocks-popup'
											  )
									}
									placeholder={
										activeMode === 'page'
											? __(
													'Search pages…',
													'blablablocks-popup'
											  )
											: __(
													'Search posts…',
													'blablablocks-popup'
											  )
									}
									value={
										parsed.type === activeMode ? target : ''
									}
									options={ options }
									isLoading={ isLoading }
									onChange={ handleSelectRecord }
									onFilterValueChange={ setSearchInput }
									allowReset={ false }
								/>
							</div>
						) }
					</div>
				</Popover>
			) }
		</>
	);
}
