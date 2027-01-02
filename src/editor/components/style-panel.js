/* eslint-disable @wordpress/no-unsafe-wp-apis -- WordPress 6.9 has no stable exports for these editor controls. */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import { useId } from '@wordpress/element';
import {
	BorderBoxControl,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
} from '@wordpress/components';
import {
	__experimentalBorderRadiusControl as BorderRadiusControl,
	__experimentalColorGradientSettingsDropdown as ColorGradientSettingsDropdown,
	__experimentalSpacingSizesControl as SpacingSizesControl,
} from '@wordpress/block-editor';

/**
 * Internal dependencies
 */
import { defaults } from '../config/wordpress';
import {
	borderRadiusValuesToCss,
	cssRadiusToBorderRadiusValues,
	getBorderControlValue,
	hasBorderValue,
} from '../utils/border';
import {
	cssBoxToSpacingValues,
	spacingSides,
	spacingValuesToCssBox,
} from '../utils/spacing';

const isGradientValue = ( value ) =>
	typeof value === 'string' &&
	( /gradient\(/i.test( value ) ||
		value.includes( 'var:preset|gradient|' ) ||
		value.includes( 'var(--wp--preset--gradient--' ) );

const toColorOrGradientSetting = ( {
	label,
	value,
	defaultValue,
	key,
	onChangeStyle,
} ) => {
	const current = value || defaultValue;
	const isGradient = isGradientValue( current );
	let hasUpdatedInTick = false;

	const handleChange = ( next ) => {
		if ( next ) {
			hasUpdatedInTick = true;
			onChangeStyle( key, next );
			Promise.resolve().then( () => {
				hasUpdatedInTick = false;
			} );
			return;
		}

		if ( ! hasUpdatedInTick ) {
			onChangeStyle( key, defaultValue );
		}
	};

	return {
		label,
		colorValue: isGradient ? undefined : current,
		gradientValue: isGradient ? current : undefined,
		onColorChange: handleChange,
		onGradientChange: handleChange,
		isShownByDefault: true,
		clearable: true,
		resetAllFilter: () => ( { [ key ]: defaultValue } ),
	};
};

/**
 * Design controls for popup color, spacing, and border.
 *
 * @param {Object}   props                       Component properties.
 * @param {Object}   props.layout                Current popup layout settings.
 * @param {Object}   props.colorGradientSettings WordPress color and gradient settings.
 * @param {Object}   props.style                 Current popup style settings.
 * @param {Function} props.onChangeStyle         Single style value change handler.
 * @param {Function} props.onChangeStyleValues   Multiple style values change handler.
 * @param {Function} props.onChangeBorder        Border value change handler.
 * @return {Element} Popup style controls.
 */
export function StylePanel( props ) {
	const {
		layout,
		colorGradientSettings,
		style,
		onChangeStyle,
		onChangeStyleValues,
		onChangeBorder,
	} = props;
	const colorPanelId = useId();

	const colorPaletteProps = {
		colors: colorGradientSettings?.colors,
		disableCustomColors: colorGradientSettings?.disableCustomColors,
		gradients: colorGradientSettings?.gradients,
		disableCustomGradients: colorGradientSettings?.disableCustomGradients,
		enableAlpha: true,
		__experimentalIsRenderedInSidebar: true,
	};

	const defaultPopupBg = defaults.style?.popupBackground || '#ffffff';
	const defaultOverlayBg =
		defaults.style?.overlayBackground || 'rgba(0,0,0,0.55)';
	const defaultCloseColor = defaults.style?.closeColor || '#1e1e1e';
	const defaultCloseBg = defaults.style?.closeBackground || 'transparent';

	const colorSettings = [
		toColorOrGradientSetting( {
			label: __( 'Background', 'blablablocks-popup' ),
			value: style.popupBackground,
			defaultValue: defaultPopupBg,
			key: 'popupBackground',
			onChangeStyle,
		} ),
		...( layout?.overlay
			? [
					{
						label: __( 'Overlay', 'blablablocks-popup' ),
						colorValue: style.overlayBackground || defaultOverlayBg,
						onColorChange: ( value ) =>
							onChangeStyle(
								'overlayBackground',
								value || defaultOverlayBg
							),
						gradients: [],
						disableCustomGradients: true,
						isShownByDefault: true,
						clearable: true,
						resetAllFilter: () => ( {
							overlayBackground: defaultOverlayBg,
						} ),
					},
			  ]
			: [] ),
		...( layout?.closeButton
			? [
					{
						label: __( 'Close icon', 'blablablocks-popup' ),
						colorValue: style.closeColor || defaultCloseColor,
						onColorChange: ( value ) =>
							onChangeStyle(
								'closeColor',
								value || defaultCloseColor
							),
						gradients: [],
						disableCustomGradients: true,
						isShownByDefault: true,
						clearable: true,
						resetAllFilter: () => ( {
							closeColor: defaultCloseColor,
						} ),
					},
					{
						label: __( 'Close background', 'blablablocks-popup' ),
						colorValue: style.closeBackground || defaultCloseBg,
						onColorChange: ( value ) =>
							onChangeStyle(
								'closeBackground',
								value || defaultCloseBg
							),
						gradients: [],
						disableCustomGradients: true,
						isShownByDefault: true,
						clearable: true,
						resetAllFilter: () => ( {
							closeBackground: defaultCloseBg,
						} ),
					},
			  ]
			: [] ),
	];

	return (
		<>
			<ToolsPanel
				className="blablablocks-popup-editor-tools-panel"
				label={ __( 'Color', 'blablablocks-popup' ) }
				panelId={ colorPanelId }
				__experimentalFirstVisibleItemClass="first"
				__experimentalLastVisibleItemClass="last"
				resetAll={ () =>
					onChangeStyleValues( {
						popupBackground: defaultPopupBg,
						overlayBackground: defaultOverlayBg,
						closeColor: defaultCloseColor,
						closeBackground: defaultCloseBg,
					} )
				}
			>
				<div className="blablablocks-popup-editor-color-group">
					<ColorGradientSettingsDropdown
						panelId={ colorPanelId }
						settings={ colorSettings }
						{ ...colorPaletteProps }
					/>
				</div>
			</ToolsPanel>
			<ToolsPanel
				className="blablablocks-popup-editor-tools-panel"
				label={ __( 'Dimensions', 'blablablocks-popup' ) }
				resetAll={ () =>
					onChangeStyleValues( {
						margin: defaults.style?.margin || '24px',
						padding: defaults.style?.padding || '32px',
					} )
				}
			>
				<ToolsPanelItem
					hasValue={ () => style.padding !== defaults.style?.padding }
					isShownByDefault
					label={ __( 'Padding', 'blablablocks-popup' ) }
					onDeselect={ () =>
						onChangeStyle(
							'padding',
							defaults.style?.padding || '32px'
						)
					}
				>
					<SpacingSizesControl
						allowReset={ false }
						label={ __( 'Padding', 'blablablocks-popup' ) }
						onChange={ ( value ) =>
							onChangeStyle(
								'padding',
								spacingValuesToCssBox( value )
							)
						}
						sides={ spacingSides }
						values={ cssBoxToSpacingValues( style.padding ) }
					/>
				</ToolsPanelItem>
				<ToolsPanelItem
					hasValue={ () => style.margin !== defaults.style?.margin }
					isShownByDefault
					label={ __( 'Margin', 'blablablocks-popup' ) }
					onDeselect={ () =>
						onChangeStyle(
							'margin',
							defaults.style?.margin || '24px'
						)
					}
				>
					<SpacingSizesControl
						allowReset={ false }
						label={ __( 'Margin', 'blablablocks-popup' ) }
						onChange={ ( value ) =>
							onChangeStyle(
								'margin',
								spacingValuesToCssBox( value )
							)
						}
						sides={ spacingSides }
						values={ cssBoxToSpacingValues( style.margin ) }
					/>
				</ToolsPanelItem>
			</ToolsPanel>
			<ToolsPanel
				className="blablablocks-popup-editor-tools-panel"
				label={ __( 'Border', 'blablablocks-popup' ) }
				resetAll={ () =>
					onChangeStyleValues( {
						border: {},
						borderType: defaults.style?.borderType || 'none',
						borderColor: defaults.style?.borderColor || '#dcdcde',
						borderWidth: defaults.style?.borderWidth || '1px',
						borderRadius: defaults.style?.borderRadius || '8px',
					} )
				}
			>
				<ToolsPanelItem
					hasValue={ () =>
						hasBorderValue( getBorderControlValue( style ) )
					}
					isShownByDefault
					label={ __( 'Border', 'blablablocks-popup' ) }
					onDeselect={ () => onChangeBorder( undefined ) }
				>
					<BorderBoxControl
						__experimentalIsRenderedInSidebar
						__next40pxDefaultSize
						enableAlpha
						label={ __( 'Border', 'blablablocks-popup' ) }
						onChange={ onChangeBorder }
						popoverOffset={ 36 }
						popoverPlacement="left-start"
						value={ getBorderControlValue( style ) }
						{ ...colorGradientSettings }
					/>
				</ToolsPanelItem>
				<ToolsPanelItem
					hasValue={ () =>
						style.borderRadius !== defaults.style?.borderRadius
					}
					isShownByDefault
					label={ __( 'Radius', 'blablablocks-popup' ) }
					onDeselect={ () =>
						onChangeStyle(
							'borderRadius',
							defaults.style?.borderRadius || '8px'
						)
					}
				>
					<BorderRadiusControl
						__next40pxDefaultSize
						label={ __( 'Radius', 'blablablocks-popup' ) }
						values={ cssRadiusToBorderRadiusValues(
							style.borderRadius
						) }
						onChange={ ( value ) =>
							onChangeStyle(
								'borderRadius',
								borderRadiusValuesToCss( value )
							)
						}
					/>
				</ToolsPanelItem>
			</ToolsPanel>
		</>
	);
}
