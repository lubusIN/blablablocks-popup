<?php
/**
 * Plugin Name:         BlaBlaBlocks Popup
 * Plugin URI:          https://lubus.in/blablablocks-popup
 * Description:         BlaBlaBlocks Popup is a powerful yet lightweight WordPress plugin that empowers you to create and manage dynamic popups seamlessly using the native Block Editor (Gutenberg).
 * Version:             0.2.0
 * Requires at least:   6.9
 * Requires PHP:        7.4
 * Author:              lubus
 * Author URI:          https://lubus.in
 * License:             MIT
 * License URI:         https://opensource.org/license/mit
 * Text Domain:         blablablocks-popup
 *
 * @package BlaBlaBlocksPopup
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'BLABLABLOCKS_POPUP_VERSION', '0.2.0' );
define( 'BLABLABLOCKS_POPUP_FILE', __FILE__ );
define( 'BLABLABLOCKS_POPUP_DIR', plugin_dir_path( __FILE__ ) );
define( 'BLABLABLOCKS_POPUP_URL', plugin_dir_url( __FILE__ ) );

require_once BLABLABLOCKS_POPUP_DIR . 'includes/class-plugin.php';

register_activation_hook( __FILE__, array( 'BlaBlaBlocks_Popup\\Plugin', 'activate' ) );
register_deactivation_hook( __FILE__, array( 'BlaBlaBlocks_Popup\\Plugin', 'deactivate' ) );

add_action( 'plugins_loaded', array( 'BlaBlaBlocks_Popup\\Plugin', 'init' ) );
