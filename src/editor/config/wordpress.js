/**
 * PHP-injected editor configuration.
 */
export const config = window.BlaBlaBlocksPopupEditor || {};
export const defaults = config.defaults || {};
export const metaKey = config.metaKey || '_popup_block_settings';
export const pluginUrl = config.pluginUrl || '';
export const homeUrl = config.homeUrl || `${ window.location.origin }/`;
