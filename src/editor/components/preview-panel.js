/* eslint-disable @wordpress/no-unsafe-wp-apis */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import {
	SelectControl,
	ToggleControl,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useEffect, useMemo } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { PREVIEW_TARGET_HOME } from '../config/constants';
import { homeUrl } from '../config/wordpress';

const getRecordTitle = ( record ) => {
	const raw = record?.title?.rendered || record?.title?.raw || '';

	if ( ! raw ) {
		return `#${ record.id }`;
	}

	const container = window.document.createElement( 'div' );
	container.innerHTML = raw;
	return container.textContent || raw;
};

const QUERY_ARGS = {
	per_page: 50,
	status: 'publish',
	_fields: [ 'id', 'title', 'link' ],
};

/**
 * Editor live site preview controls.
 *
 * @param {Object}   props                Component properties.
 * @param {boolean}  props.enabled        Whether the live background iframe is enabled.
 * @param {string}   props.target         Selected preview target key.
 * @param {Function} props.onToggle       Toggle handler for live preview.
 * @param {Function} props.onChangeTarget Handler for changing preview content target.
 * @param {Function} props.onResolveUrl   Callback invoked with the resolved preview URL.
 * @return {Element} Popup preview controls.
 */
export function PreviewPanel( {
	enabled,
	target,
	onToggle,
	onChangeTarget,
	onResolveUrl,
} ) {
	const { pages, posts } = useSelect( ( select ) => {
		const coreSelect = select( 'core' );
		return {
			pages:
				coreSelect.getEntityRecords( 'postType', 'page', {
					...QUERY_ARGS,
					orderby: 'title',
					order: 'asc',
				} ) || [],
			posts:
				coreSelect.getEntityRecords( 'postType', 'post', {
					...QUERY_ARGS,
					orderby: 'date',
					order: 'desc',
				} ) || [],
		};
	}, [] );

	const urlMap = useMemo( () => {
		const map = new Map( [ [ PREVIEW_TARGET_HOME, homeUrl ] ] );

		pages.forEach( ( page ) => {
			if ( page?.link ) {
				map.set( `page:${ page.id }`, page.link );
			}
		} );

		posts.forEach( ( post ) => {
			if ( post?.link ) {
				map.set( `post:${ post.id }`, post.link );
			}
		} );

		return map;
	}, [ pages, posts ] );

	const resolvedTarget = urlMap.has( target ) ? target : PREVIEW_TARGET_HOME;
	const resolvedUrl = urlMap.get( resolvedTarget ) || homeUrl;

	useEffect( () => {
		onResolveUrl( resolvedUrl );
	}, [ onResolveUrl, resolvedUrl ] );

	return (
		<ToolsPanel
			className="blablablocks-popup-editor-tools-panel"
			label={ __( 'Preview', 'blablablocks-popup' ) }
			resetAll={ () => {
				onToggle( true );
				onChangeTarget( PREVIEW_TARGET_HOME );
			} }
		>
			<ToolsPanelItem
				hasValue={ () => ! enabled }
				isShownByDefault
				label={ __( 'Live preview', 'blablablocks-popup' ) }
				onDeselect={ () => onToggle( true ) }
			>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Show live preview', 'blablablocks-popup' ) }
					checked={ !! enabled }
					onChange={ ( value ) => onToggle( !! value ) }
				/>
			</ToolsPanelItem>
			{ enabled && (
				<ToolsPanelItem
					hasValue={ () => target !== PREVIEW_TARGET_HOME }
					isShownByDefault
					label={ __( 'Preview content', 'blablablocks-popup' ) }
					onDeselect={ () => onChangeTarget( PREVIEW_TARGET_HOME ) }
				>
					<SelectControl
						__next40pxDefaultSize
						__nextHasNoMarginBottom
						label={ __( 'Preview content', 'blablablocks-popup' ) }
						value={ resolvedTarget }
						onChange={ onChangeTarget }
					>
						<option value={ PREVIEW_TARGET_HOME }>
							{ __( 'Homepage', 'blablablocks-popup' ) }
						</option>
						{ pages.length > 0 && (
							<optgroup
								label={ __( 'Pages', 'blablablocks-popup' ) }
							>
								{ pages.map( ( page ) => (
									<option
										key={ `page:${ page.id }` }
										value={ `page:${ page.id }` }
									>
										{ getRecordTitle( page ) }
									</option>
								) ) }
							</optgroup>
						) }
						{ posts.length > 0 && (
							<optgroup
								label={ __( 'Posts', 'blablablocks-popup' ) }
							>
								{ posts.map( ( post ) => (
									<option
										key={ `post:${ post.id }` }
										value={ `post:${ post.id }` }
									>
										{ getRecordTitle( post ) }
									</option>
								) ) }
							</optgroup>
						) }
					</SelectControl>
				</ToolsPanelItem>
			) }
		</ToolsPanel>
	);
}
