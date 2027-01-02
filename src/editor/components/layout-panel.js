/* eslint-disable @wordpress/no-unsafe-wp-apis */

/**
 * WordPress dependencies
 */
import { __ } from '@wordpress/i18n';
import {
	AlignmentMatrixControl,
	BaseControl,
	Flex,
	ToggleControl,
	__experimentalToolsPanel as ToolsPanel,
	__experimentalToolsPanelItem as ToolsPanelItem,
	__experimentalUnitControl as UnitControl,
} from '@wordpress/components';

/**
 * Internal dependencies
 */
import { defaults } from '../config/wordpress';
import { PopupDimensionControl } from './dimension-control';

const closeButtonSizeUnits = [ { value: 'px', label: 'px', step: 1 } ];

/**
 * Popup placement, sizing, overlay, and close-button controls.
 *
 * @param {Object}   props                   Component properties.
 * @param {Object}   props.layout            Current popup layout settings.
 * @param {string}   props.position          Current popup position.
 * @param {number}   props.closeSize         Current close button size in pixels.
 * @param {Function} props.onChangeLayout    Layout change handler.
 * @param {Function} props.onChangeCloseSize Close button size change handler.
 * @param {Function} props.onChangePosition  Position change handler.
 * @param {Function} props.onResetLayout     Reset layout values handler.
 * @return {Element} Popup layout controls.
 */
export function LayoutPanel( {
	layout,
	position,
	closeSize,
	onChangeLayout,
	onChangeCloseSize,
	onChangePosition,
	onResetLayout,
} ) {
	const defaultCloseSize = Math.max( 32, defaults.style?.closeSize || 32 );
	return (
		<ToolsPanel
			className="blablablocks-popup-editor-tools-panel"
			label={ __( 'Layout', 'blablablocks-popup' ) }
			resetAll={ () =>
				onResetLayout( {
					width: defaults.layout?.width || '640px',
					height: defaults.layout?.height || 'auto',
					horizontal: defaults.layout?.horizontal || 'center',
					vertical: defaults.layout?.vertical || 'center',
					overlay: defaults.layout?.overlay ?? true,
					closeButton: defaults.layout?.closeButton ?? true,
				} )
			}
		>
			<ToolsPanelItem
				hasValue={ () =>
					layout.width !== ( defaults.layout?.width || '640px' )
				}
				isShownByDefault
				label={ __( 'Width', 'blablablocks-popup' ) }
				onDeselect={ () =>
					onChangeLayout( 'width', defaults.layout?.width || '640px' )
				}
			>
				<PopupDimensionControl
					label={ __( 'Width', 'blablablocks-popup' ) }
					type="width"
					value={ layout.width }
					onChange={ ( value ) => onChangeLayout( 'width', value ) }
				/>
			</ToolsPanelItem>
			<ToolsPanelItem
				hasValue={ () =>
					layout.height !== ( defaults.layout?.height || 'auto' )
				}
				isShownByDefault
				label={ __( 'Height', 'blablablocks-popup' ) }
				onDeselect={ () =>
					onChangeLayout(
						'height',
						defaults.layout?.height || 'auto'
					)
				}
			>
				<PopupDimensionControl
					label={ __( 'Height', 'blablablocks-popup' ) }
					type="height"
					value={ layout.height }
					onChange={ ( value ) => onChangeLayout( 'height', value ) }
				/>
			</ToolsPanelItem>
			<ToolsPanelItem
				hasValue={ () =>
					layout.horizontal !==
						( defaults.layout?.horizontal || 'center' ) ||
					layout.vertical !==
						( defaults.layout?.vertical || 'center' )
				}
				isShownByDefault
				label={ __( 'Position', 'blablablocks-popup' ) }
				onDeselect={ () => onChangePosition( 'center' ) }
			>
				<Flex
					className="blablablocks-popup-editor-position-control"
					direction="column"
					gap={ 2 }
					expanded={ false }
				>
					<BaseControl.VisualLabel>
						{ __( 'Position', 'blablablocks-popup' ) }
					</BaseControl.VisualLabel>
					<AlignmentMatrixControl
						label={ __( 'Popup position', 'blablablocks-popup' ) }
						value={ position }
						onChange={ onChangePosition }
						width={ 46 }
					/>
				</Flex>
			</ToolsPanelItem>
			<ToolsPanelItem
				hasValue={ () =>
					layout.overlay !== ( defaults.layout?.overlay ?? true )
				}
				isShownByDefault
				label={ __( 'Overlay', 'blablablocks-popup' ) }
				onDeselect={ () =>
					onChangeLayout(
						'overlay',
						defaults.layout?.overlay ?? true
					)
				}
			>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Show overlay', 'blablablocks-popup' ) }
					checked={ !! layout.overlay }
					onChange={ ( value ) =>
						onChangeLayout( 'overlay', !! value )
					}
				/>
			</ToolsPanelItem>
			<ToolsPanelItem
				hasValue={ () =>
					layout.closeButton !==
					( defaults.layout?.closeButton ?? true )
				}
				isShownByDefault
				label={ __( 'Close button', 'blablablocks-popup' ) }
				onDeselect={ () =>
					onChangeLayout(
						'closeButton',
						defaults.layout?.closeButton ?? true
					)
				}
			>
				<ToggleControl
					__nextHasNoMarginBottom
					label={ __( 'Show close button', 'blablablocks-popup' ) }
					checked={ !! layout.closeButton }
					onChange={ ( value ) =>
						onChangeLayout( 'closeButton', !! value )
					}
				/>
			</ToolsPanelItem>
			{ layout.closeButton && (
				<ToolsPanelItem
					hasValue={ () => closeSize !== defaultCloseSize }
					isShownByDefault
					label={ __( 'Close button size', 'blablablocks-popup' ) }
					onDeselect={ () => onChangeCloseSize( defaultCloseSize ) }
				>
					<UnitControl
						__next40pxDefaultSize
						label={ __(
							'Close button size',
							'blablablocks-popup'
						) }
						min={ 32 }
						size="__unstable-large"
						units={ closeButtonSizeUnits }
						onChange={ ( value ) =>
							onChangeCloseSize(
								! value
									? defaultCloseSize
									: Math.max(
											32,
											Number.parseFloat( value ) ||
												defaultCloseSize
									  )
							)
						}
						value={ `${ Math.max(
							32,
							Number( closeSize || defaultCloseSize )
						) }px` }
					/>
				</ToolsPanelItem>
			) }
		</ToolsPanel>
	);
}
