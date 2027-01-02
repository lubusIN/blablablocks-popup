/**
 * Internal dependencies
 */
import { settingsTabs } from '../tabs';

describe( 'settingsTabs configuration', () => {
	it( 'has tabs in the expected user access order: Triggers -> Rules -> Conditions -> Advanced', () => {
		const tabIds = settingsTabs.map( ( tab ) => tab.id );
		expect( tabIds ).toEqual( [
			'triggers',
			'rules',
			'conditions',
			'advanced',
		] );
	} );

	it( 'has clear and non-redundant labels for all tabs', () => {
		const labels = settingsTabs.map( ( tab ) => tab.label );
		expect( labels ).toEqual( [
			'Triggers',
			'Rules',
			'Conditions',
			'Advanced',
		] );
	} );

	it( 'defines structured sections for each tab with titles and fields', () => {
		settingsTabs.forEach( ( tab ) => {
			expect( Array.isArray( tab.sections ) ).toBe( true );
			expect( tab.sections.length ).toBeGreaterThan( 0 );

			tab.sections.forEach( ( section ) => {
				expect( section.id ).toBeDefined();
				expect( section.title ).toBeDefined();
				expect( Array.isArray( section.fields ) ).toBe( true );
				expect( section.fields.length ).toBeGreaterThan( 0 );
			} );
		} );
	} );

	it( 'hides specific location conditions when entire site inclusion is active', () => {
		const conditionsTab = settingsTabs.find(
			( tab ) => tab.id === 'conditions'
		);
		const specificLocations = conditionsTab.sections.find(
			( section ) => section.id === 'specific_locations'
		);

		expect( typeof specificLocations.isVisible ).toBe( 'function' );
		expect(
			specificLocations.isVisible( { includeEntireSite: true } )
		).toBe( false );
		expect(
			specificLocations.isVisible( { includeEntireSite: false } )
		).toBe( true );
	} );
} );
