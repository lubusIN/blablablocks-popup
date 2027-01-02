/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';

const fieldWithoutSideLabel = ( id ) => ( {
	id,
	layout: { type: 'regular', labelPosition: 'none' },
} );

/**
 * Vertical settings tabs shown in the DataForm modal.
 * Order: Triggers -> Rules -> Conditions -> Advanced.
 */
export const settingsTabs = [
	{
		id: 'triggers',
		label: __( 'Triggers', 'blablablocks-popup' ),
		description: __(
			'Events that automatically open this popup.',
			'blablablocks-popup'
		),
		sections: [
			{
				id: 'page_timing',
				title: __( 'Page & Timing', 'blablablocks-popup' ),
				description: __(
					'Trigger popup based on page load or visitor inactivity.',
					'blablablocks-popup'
				),
				fields: [
					'pageLoad',
					'pageLoadDelay',
					'inactivity',
					'inactivitySeconds',
					'exitIntent',
				],
			},
			{
				id: 'user_interaction',
				title: __( 'User Interaction', 'blablablocks-popup' ),
				description: __(
					'Trigger popup when visitors scroll or click on the page.',
					'blablablocks-popup'
				),
				fields: [
					'scroll',
					'scrollType',
					'scrollDirection',
					'scrollAmount',
					'scrollSelector',
					'click',
					'clickCount',
				],
			},
		],
		fields: [
			'pageLoad',
			'pageLoadDelay',
			'inactivity',
			'inactivitySeconds',
			'exitIntent',
			'scroll',
			'scrollType',
			'scrollDirection',
			'scrollAmount',
			'scrollSelector',
			'click',
			'clickCount',
		],
	},
	{
		id: 'rules',
		label: __( 'Rules', 'blablablocks-popup' ),
		description: __(
			'Targeting and frequency limits for visitors and devices.',
			'blablablocks-popup'
		),
		sections: [
			{
				id: 'audience_devices',
				title: __( 'Audience & Devices', 'blablablocks-popup' ),
				description: __(
					'Filter visitors by device type or authentication state.',
					'blablablocks-popup'
				),
				fields: [ 'devices', 'hideLoggedIn', 'hideRoles' ],
			},
			{
				id: 'frequency_limits',
				title: __( 'Frequency & Limits', 'blablablocks-popup' ),
				description: __(
					'Control how many times and when this popup can be displayed.',
					'blablablocks-popup'
				),
				fields: [
					'maxDisplays',
					'maxDisplaysCount',
					'countMode',
					'pageViews',
					'pageViewsCount',
					'sessions',
					'sessionsCount',
				],
			},
			{
				id: 'traffic_referrers',
				title: __( 'Traffic & Referrers', 'blablablocks-popup' ),
				description: __(
					'Show or hide based on traffic origin or referring URL.',
					'blablablocks-popup'
				),
				fields: [
					'arrivingFrom',
					'referrerUrl',
					'referrerMode',
					'referrerPattern',
					'referrerRegex',
				],
			},
		],
		fields: [
			'devices',
			'hideLoggedIn',
			'hideRoles',
			'maxDisplays',
			'maxDisplaysCount',
			'countMode',
			'pageViews',
			'pageViewsCount',
			'sessions',
			'sessionsCount',
			'arrivingFrom',
			'referrerUrl',
			'referrerMode',
			'referrerPattern',
			'referrerRegex',
		],
	},
	{
		id: 'conditions',
		label: __( 'Conditions', 'blablablocks-popup' ),
		description: __(
			'Choose where this popup can appear on your site.',
			'blablablocks-popup'
		),
		sections: [
			{
				id: 'site_display',
				title: __( 'Display Scope', 'blablablocks-popup' ),
				description: __(
					'Display across the entire website or target specific locations.',
					'blablablocks-popup'
				),
				fields: [ 'includeEntireSite' ],
			},
			{
				id: 'specific_locations',
				title: __( 'Specific Locations', 'blablablocks-popup' ),
				description: __(
					'Target specific pages, post types, or archives.',
					'blablablocks-popup'
				),
				isVisible: ( data ) => ! data.includeEntireSite,
				fields: [
					'includeFrontPage',
					'includeSingular',
					fieldWithoutSideLabel( 'includeSingularIds' ),
					'includeArchives',
					fieldWithoutSideLabel( 'includeArchiveIds' ),
				],
			},
			{
				id: 'exclusions',
				title: __( 'Exclusions', 'blablablocks-popup' ),
				description: __(
					'Always hide this popup on specific pages or content IDs.',
					'blablablocks-popup'
				),
				fields: [ 'excludeFrontPage', 'excludeIds' ],
			},
		],
		fields: [
			'includeEntireSite',
			'includeFrontPage',
			'includeSingular',
			fieldWithoutSideLabel( 'includeSingularIds' ),
			'includeArchives',
			fieldWithoutSideLabel( 'includeArchiveIds' ),
			'excludeFrontPage',
			'excludeIds',
		],
	},
	{
		id: 'advanced',
		label: __( 'Advanced', 'blablablocks-popup' ),
		description: __(
			'Closing behavior, scroll locking, and manual trigger selectors.',
			'blablablocks-popup'
		),
		sections: [
			{
				id: 'closing_dismissal',
				title: __( 'Closing & Dismissal', 'blablablocks-popup' ),
				description: __(
					'Configure how and when visitors can dismiss this popup.',
					'blablablocks-popup'
				),
				fields: [
					'preventOverlayClose',
					'preventEscClose',
					'autoClose',
					'closeDelay',
				],
			},
			{
				id: 'page_behavior',
				title: __( 'Page Behavior', 'blablablocks-popup' ),
				description: __(
					'Control background page scrolling and multiple popup prevention.',
					'blablablocks-popup'
				),
				fields: [ 'disableScroll', 'avoidMultiple' ],
			},
			{
				id: 'manual_triggers',
				title: __( 'Manual Selectors', 'blablablocks-popup' ),
				description: __(
					'Custom CSS selectors that manually trigger this popup on click.',
					'blablablocks-popup'
				),
				fields: [ 'openSelectors' ],
			},
		],
		fields: [
			'preventOverlayClose',
			'preventEscClose',
			'autoClose',
			'closeDelay',
			'disableScroll',
			'avoidMultiple',
			'openSelectors',
		],
	},
];
