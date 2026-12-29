/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';

/**
 * Internal dependencies
 */
import { PopupPreviewBox } from './popup-preview-box';
import { AuthorCell, DateCell, StatusBadge } from './table-cells';
import { config } from '../config/wordpress';
import { getPopupTitle } from '../utils/view';

function PopupThumbnail( { item } ) {
	return (
		<PopupPreviewBox
			popup={ item }
			className="blablablocks-popup-thumbnail"
			boxClass="blablablocks-popup-thumbnail__box"
			aria-hidden="true"
		/>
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
