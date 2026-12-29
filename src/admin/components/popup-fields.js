/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';

/**
 * Internal dependencies
 */
import { AuthorCell, DateCell, StatusBadge } from './table-cells';
import { config } from '../config/wordpress';
import { getPopupTitle } from '../utils/view';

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

function PopupThumbnail( { item } ) {
	const layout = item?.settings?.layout || {};
	const style = item?.settings?.style || {};
	const hasOverlay = !! layout.overlay;
	const isFullWidth = layout.width === '100%';

	return (
		<div
			className="blablablocks-popup-thumbnail"
			style={ {
				background: hasOverlay
					? style.overlayBackground || 'rgba(0,0,0,0.08)'
					: '#f6f7f7',
				justifyContent: getJustifyContent( layout.horizontal ),
				alignItems: getAlignItems( layout.vertical ),
			} }
			aria-hidden="true"
		>
			<span
				className={ `blablablocks-popup-thumbnail__box${
					isFullWidth ? ' is-bar' : ''
				}` }
				style={ {
					background: style.popupBackground || '#fff',
				} }
			/>
		</div>
	);
}

/**
 * Build DataViews field definitions for the popups collection.
 *
 * @param {Object[]} visiblePopups Current popup rows.
 * @return {Object[]} DataViews field definitions.
 */
export const createPopupFields = ( visiblePopups ) => {
	const authors = Array.from(
		new Map(
			visiblePopups
				.filter( ( popup ) => popup.authorName )
				.map( ( popup ) => [
					popup.authorName,
					{ value: popup.authorName, label: popup.authorName },
				] )
		).values()
	);

	return [
		{
			id: 'media',
			label: __( 'Preview', 'blablablocks-popup' ),
			enableSorting: false,
			enableHiding: false,
			render: PopupThumbnail,
		},
		{
			id: 'title',
			type: 'text',
			label: __( 'Title', 'blablablocks-popup' ),
			enableGlobalSearch: true,
			enableHiding: false,
			render: ( { item } ) => {
				const title = getPopupTitle( item );

				return item.status === 'trash' ? (
					<span className="blablablocks-popup-title-link">
						{ title }
					</span>
				) : (
					<Button
						className="blablablocks-popup-title-link"
						variant="link"
						href={ item.editUrl }
						onClick={ ( event ) => event.stopPropagation() }
					>
						{ title }
					</Button>
				);
			},
		},
		{
			id: 'status',
			type: 'text',
			label: __( 'Status', 'blablablocks-popup' ),
			enableGlobalSearch: true,
			elements: Object.entries( config.statuses || {} ).map(
				( [ value, label ] ) => ( { value, label } )
			),
			filterBy: { operators: [ 'isAny', 'isNone' ] },
			render: StatusBadge,
		},
		{
			id: 'authorName',
			type: 'text',
			label: __( 'Author', 'blablablocks-popup' ),
			enableGlobalSearch: true,
			elements: authors,
			filterBy: { operators: [ 'isAny', 'isNone' ] },
			render: AuthorCell,
		},
		{
			id: 'triggersSummary',
			type: 'text',
			label: __( 'Triggers', 'blablablocks-popup' ),
			enableGlobalSearch: true,
		},
		{
			id: 'conditionsSummary',
			type: 'text',
			label: __( 'Conditions', 'blablablocks-popup' ),
			enableGlobalSearch: true,
		},
		{
			id: 'devicesSummary',
			type: 'text',
			label: __( 'Devices', 'blablablocks-popup' ),
			enableGlobalSearch: true,
		},
		{
			id: 'date',
			type: 'datetime',
			label: __( 'Date', 'blablablocks-popup' ),
			getValue: ( { item } ) =>
				item.status === 'publish' ? item.date : item.modified,
			render: DateCell,
		},
	];
};
