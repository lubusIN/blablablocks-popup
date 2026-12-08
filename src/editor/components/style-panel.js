/* eslint-disable @wordpress/no-unsafe-wp-apis -- WordPress 6.9 has no stable exports for these editor controls. */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import {
	BorderBoxControl,
	Button,
	ColorIndicator,
	ColorPalette,
	Dropdown,
	FlexItem,
	__experimentalDropdownContentWrapper as DropdownContentWrapper,
	__experimentalHStack as HStack,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';
import {
	__experimentalBorderRadiusControl as BorderRadiusControl,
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

const closeButtonSizeUnits = [ { value: 'px', label: 'px', step: 1 } ];

/**
 * Color picker dropdown wrapped in a ToolsPanelItem.
 *
 * @param {Object}   props                         Component properties.
 * @param {string}   props.label                   Color setting label.
 * @param {string}   props.value                   Current color value.
 * @param {string}   props.defaultValue            Default color value.
 * @param {Function} props.onChange                Change handler.
 * @param {Function} props.onReset                 Reset handler.
 * @param {Object}   props.colorGradientSettings   Theme color settings.
 * @param {boolean}  [props.isShownByDefault=true] Whether the control is shown by default.
 * @return {Element} Color dropdown control.
 */
function PopupColorControl( {
	label,
	value,
	defaultValue,
	onChange,
	onReset,
	colorGradientSettings,
	isShownByDefault = true,
} ) {
	return (
		<ToolsPanelItem
			hasValue={ () => value !== defaultValue }
			isShownByDefault={ isShownByDefault }
			label={ label }
			onDeselect={ onReset }
		>
			<Dropdown
				popoverProps={ {
					placement: 'left-start',
					offset: 36,
					shift: true,
				} }
				className="blablablocks-popup-editor-color-dropdown"
				renderToggle={ ( { isOpen, onToggle } ) => (
					<Button
						__next40pxDefaultSize
						onClick={ onToggle }
						aria-expanded={ isOpen }
						className="blablablocks-popup-editor-color-button"
					>
						<HStack justify="flex-start" spacing={ 2 }>
							<ColorIndicator
								className="component-color-indicator"
								colorValue={ value }
							/>
							<FlexItem className="blablablocks-popup-editor-color-label">
								{ label }
							</FlexItem>
						</HStack>
					</Button>
				) }
				renderContent={ () => (
					<DropdownContentWrapper paddingSize="none">
						<div className="blablablocks-popup-editor-color-picker-popover">
							<ColorPalette
								value={ value }
								onChange={ onChange }
								enableAlpha
								{ ...colorGradientSettings }
							/>
						</div>
					</DropdownContentWrapper>
				) }
			/>
		</ToolsPanelItem>
	);
}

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
	return (
		<>
			<ToolsPanel
				className="blablablocks-popup-editor-tools-panel"
				label={ __( 'Background', 'blablablocks-popup' ) }
				resetAll={ () =>
					onChangeStyleValues( {
						popupBackground:
							defaults.style?.popupBackground || '#ffffff',
						overlayBackground:
							defaults.style?.overlayBackground ||
							'rgba(0,0,0,0.55)',
					} )
				}
			>
				<PopupColorControl
					label={ __( 'Color', 'blablablocks-popup' ) }
					value={
						style.popupBackground ||
						defaults.style?.popupBackground ||
						'#ffffff'
					}
					defaultValue={
						defaults.style?.popupBackground || '#ffffff'
					}
					onChange={ ( value ) =>
						onChangeStyle(
							'popupBackground',
							value ||
								defaults.style?.popupBackground ||
								'#ffffff'
						)
					}
					onReset={ () =>
						onChangeStyle(
							'popupBackground',
							defaults.style?.popupBackground || '#ffffff'
						)
					}
					colorGradientSettings={ colorGradientSettings }
				/>
				{ layout?.overlay && (
					<PopupColorControl
						label={ __( 'Overlay', 'blablablocks-popup' ) }
						value={
							style.overlayBackground ||
							defaults.style?.overlayBackground ||
							'rgba(0,0,0,0.55)'
						}
						defaultValue={
							defaults.style?.overlayBackground ||
							'rgba(0,0,0,0.55)'
						}
						onChange={ ( value ) =>
							onChangeStyle(
								'overlayBackground',
								value ||
									defaults.style?.overlayBackground ||
									'rgba(0,0,0,0.55)'
							)
						}
						onReset={ () =>
							onChangeStyle(
								'overlayBackground',
								defaults.style?.overlayBackground ||
									'rgba(0,0,0,0.55)'
							)
						}
						colorGradientSettings={ colorGradientSettings }
					/>
				) }
			</ToolsPanel>
			{ layout?.closeButton && (
				<ToolsPanel
					className="blablablocks-popup-editor-tools-panel"
					label={ __( 'Close button', 'blablablocks-popup' ) }
					resetAll={ () =>
						onChangeStyleValues( {
							closeColor: defaults.style?.closeColor || '#1e1e1e',
							closeBackground:
								defaults.style?.closeBackground ||
								'transparent',
							closeSize: defaults.style?.closeSize || 28,
						} )
					}
				>
					<PopupColorControl
						label={ __( 'Color', 'blablablocks-popup' ) }
						value={
							style.closeColor ||
							defaults.style?.closeColor ||
							'#1e1e1e'
						}
						defaultValue={ defaults.style?.closeColor || '#1e1e1e' }
						onChange={ ( value ) =>
							onChangeStyle(
								'closeColor',
								value || defaults.style?.closeColor || '#1e1e1e'
							)
						}
						onReset={ () =>
							onChangeStyle(
								'closeColor',
								defaults.style?.closeColor || '#1e1e1e'
							)
						}
						colorGradientSettings={ colorGradientSettings }
					/>
					<PopupColorControl
						label={ __( 'Background', 'blablablocks-popup' ) }
						value={
							style.closeBackground ||
							defaults.style?.closeBackground ||
							'transparent'
						}
						defaultValue={
							defaults.style?.closeBackground || 'transparent'
						}
						onChange={ ( value ) =>
							onChangeStyle(
								'closeBackground',
								value ||
									defaults.style?.closeBackground ||
									'transparent'
							)
						}
						onReset={ () =>
							onChangeStyle(
								'closeBackground',
								defaults.style?.closeBackground || 'transparent'
							)
						}
						colorGradientSettings={ colorGradientSettings }
					/>
					<ToolsPanelItem
						hasValue={ () =>
							style.closeSize !== defaults.style?.closeSize
						}
						isShownByDefault
						label={ __( 'Size', 'blablablocks-popup' ) }
						onDeselect={ () =>
							onChangeStyle(
								'closeSize',
								defaults.style?.closeSize || 28
							)
						}
					>
						<UnitControl
							__next40pxDefaultSize
							label={ __( 'Size', 'blablablocks-popup' ) }
							min={ 12 }
							size="__unstable-large"
							units={ closeButtonSizeUnits }
							onChange={ ( value ) =>
								onChangeStyle(
									'closeSize',
									! value
										? defaults.style?.closeSize || 28
										: Math.max(
												12,
												Number.parseFloat( value ) || 28
										  )
								)
							}
							value={ `${
								style.closeSize ||
								defaults.style?.closeSize ||
								28
							}px` }
						/>
					</ToolsPanelItem>
				</ToolsPanel>
			) }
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
