<?php
/**
 * Admin page and assets.
 *
 * @package BlaBlaBlocksPopup
 */

namespace BlaBlaBlocks_Popup;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * BlaBlaBlocks Popup admin app integration.
 *
 * @since 0.1.0
 */
final class Admin {

	/**
	 * Add admin page.
	 *
	 * @since 0.1.0
	 */
	public static function register_page() {
		add_menu_page(
			__( 'Popup', 'blablablocks-popup' ),
			__( 'Popups', 'blablablocks-popup' ),
			'edit_posts',
			Plugin::MENU_SLUG,
			array( __CLASS__, 'render_page' ),
			Plugin::menu_icon(),
			58
		);
	}

	/**
	 * Redirect direct list-table access to the modern app.
	 *
	 * @since 0.1.0
	 */
	public static function redirect_classic_list_table() {
		global $pagenow;

		if ( 'edit.php' !== $pagenow || Plugin::POST_TYPE !== filter_input( INPUT_GET, 'post_type', FILTER_SANITIZE_FULL_SPECIAL_CHARS ) ) {
			return;
		}

		wp_safe_redirect( admin_url( 'admin.php?page=' . Plugin::MENU_SLUG ) );
		exit;
	}

	/**
	 * Render admin app shell.
	 *
	 * @since 0.1.0
	 */
	public static function render_page() {
		echo '<div class="wrap blablablocks-popup-admin-wrap"><div id="blablablocks-popup-admin"></div></div>';
	}

	/**
	 * Enqueue admin assets.
	 *
	 * @since 0.1.0
	 *
	 * @param string $hook Hook suffix.
	 */
	public static function enqueue_assets( $hook ) {
		if ( 'toplevel_page_' . Plugin::MENU_SLUG !== $hook ) {
			return;
		}

		Assets::enqueue_admin( self::script_data() );
	}

	/**
	 * Enqueue block editor sidebar assets.
	 *
	 * @since 0.1.0
	 */
	public static function enqueue_editor_assets() {
		$screen = get_current_screen();

		if ( ! $screen || Plugin::POST_TYPE !== $screen->post_type ) {
			return;
		}

		$post_id = self::get_current_editor_post_id();

		Assets::enqueue_editor(
			self::editor_script_data( $post_id ),
			self::get_editor_canvas_css( $post_id )
		);
	}

	/**
	 * Add popup preview styles to the iframed editor canvas.
	 *
	 * @since 0.1.0
	 *
	 * @param array                    $editor_settings Editor settings.
	 * @param \WP_Block_Editor_Context $context         Editor context.
	 * @return array
	 */
	public static function add_editor_canvas_styles( $editor_settings, $context ) {
		if ( empty( $context->post ) || Plugin::POST_TYPE !== $context->post->post_type ) {
			return $editor_settings;
		}

		$editor_settings['styles'][] = array(
			'css'            => self::get_editor_canvas_css( $context->post->ID ),
			'__unstableType' => 'theme',
		);

		return $editor_settings;
	}

	/**
	 * Admin app data.
	 *
	 * @since 0.1.0
	 *
	 * @return array
	 */
	private static function script_data() {
		return array(
			'restUrl'    => esc_url_raw( rest_url( Plugin::REST_NS ) ),
			'nonce'      => wp_create_nonce( 'wp_rest' ),
			'postType'   => Plugin::POST_TYPE,
			'defaults'   => Settings::defaults(),
			'newPostUrl' => admin_url( 'post-new.php?post_type=' . Plugin::POST_TYPE ),
			'statuses'   => array(
				'publish' => __( 'Published', 'blablablocks-popup' ),
				'draft'   => __( 'Draft', 'blablablocks-popup' ),
				'pending' => __( 'Pending', 'blablablocks-popup' ),
				'future'  => __( 'Scheduled', 'blablablocks-popup' ),
				'private' => __( 'Private', 'blablablocks-popup' ),
				'trash'   => __( 'Trash', 'blablablocks-popup' ),
			),
		);
	}

	/**
	 * Block editor script data.
	 *
	 * @since 0.1.0
	 *
	 * @param int $post_id Popup post ID.
	 * @return array
	 */
	private static function editor_script_data( $post_id ) {
		return array(
			'postId'    => $post_id,
			'postType'  => Plugin::POST_TYPE,
			'metaKey'   => Plugin::META_KEY,
			'pluginUrl' => BLABLABLOCKS_POPUP_URL,
			'homeUrl'   => home_url( '/' ),
			'defaults'  => Settings::defaults(),
		);
	}

	/**
	 * Resolve the post being edited from the editor request.
	 *
	 * @since 0.1.0
	 *
	 * @return int
	 */
	private static function get_current_editor_post_id() {
		$post_id = filter_input( INPUT_GET, 'post', FILTER_VALIDATE_INT );

		return $post_id ? absint( $post_id ) : 0;
	}

	/**
	 * Cached compiled editor canvas stylesheet contents.
	 *
	 * @var string|null
	 */
	private static $editor_canvas_static_css = null;

	/**
	 * Build popup preview CSS for the editor canvas.
	 *
	 * @since 0.1.0
	 *
	 * @param int $post_id Popup post ID.
	 * @return string
	 */
	private static function get_editor_canvas_css( $post_id = 0 ) {
		$settings = $post_id ? Settings::get( $post_id ) : Settings::defaults();
		$vars     = self::get_editor_canvas_variables( $settings['layout'], $settings['style'] );
		$vars_css = 'body.post-type-popup_block.editor-styles-wrapper, .editor-styles-wrapper.blablablocks-popup-editor-canvas {' . self::format_editor_canvas_variables( $vars ) . '}';

		if ( null === self::$editor_canvas_static_css ) {
			$canvas_file                    = BLABLABLOCKS_POPUP_DIR . 'build/editor-canvas.css';
			self::$editor_canvas_static_css = file_exists( $canvas_file ) ? (string) file_get_contents( $canvas_file ) : ''; // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents -- Reading local compiled stylesheet.
		}

		return $vars_css . self::$editor_canvas_static_css;
	}

	/**
	 * Build popup preview CSS variable values.
	 *
	 * @since 0.1.0
	 *
	 * @param array $layout Layout settings.
	 * @param array $style  Style settings.
	 * @return array
	 */
	private static function get_editor_canvas_variables( array $layout, array $style ) {
		$width      = self::sanitize_css_value( $layout['width'] ?? '640px', '640px' );
		$height     = self::sanitize_css_value( $layout['height'] ?? 'auto', 'auto' );
		$borders    = self::get_editor_canvas_border_variables( $style );
		$box_shadow = ! empty( $style['boxShadow'] ) ? self::sanitize_css_value( $style['boxShadow'], 'none' ) : 'none';
		$close_size = max( 32, absint( $style['closeSize'] ?? 32 ) ) . 'px';

		return array_merge(
			array(
				'--blablablocks-popup-editor-width'       => $width,
				'--blablablocks-popup-editor-height'      => $height,
				'--blablablocks-popup-editor-align-x'     => self::get_flex_alignment( $layout['horizontal'] ?? 'center' ),
				'--blablablocks-popup-editor-align-y'     => self::get_flex_alignment( $layout['vertical'] ?? 'center' ),
				'--blablablocks-popup-editor-overlay-background' => ! empty( $layout['overlay'] ) ? self::sanitize_css_value( $style['overlayBackground'] ?? 'rgba(0,0,0,.55)', 'rgba(0,0,0,.55)' ) : '#f0f0f0',
				'--blablablocks-popup-editor-overlay-backdrop' => ! empty( $layout['overlay'] ) ? self::sanitize_css_value( $style['overlayBackground'] ?? 'rgba(0,0,0,.55)', 'rgba(0,0,0,.55)' ) : 'transparent',
				'--blablablocks-popup-editor-background'  => self::sanitize_css_value( $style['popupBackground'] ?? '#ffffff', '#ffffff' ),
				'--blablablocks-popup-editor-radius'      => self::sanitize_optional_css_value( $style['borderRadius'] ?? null, '8px' ),
				'--blablablocks-popup-editor-box-shadow'  => $box_shadow,
				'--blablablocks-popup-editor-margin'      => self::sanitize_optional_css_value( $style['margin'] ?? null, '24px' ),
				'--blablablocks-popup-editor-padding'     => self::sanitize_optional_css_value( $style['padding'] ?? null, '32px' ),
				'--blablablocks-popup-editor-close-display' => ! empty( $layout['closeButton'] ) ? 'flex' : 'none',
				'--blablablocks-popup-editor-close-size'  => $close_size,
				'--blablablocks-popup-editor-close-color' => self::sanitize_css_value( $style['closeColor'] ?? '#1e1e1e', '#1e1e1e' ),
				'--blablablocks-popup-editor-close-background' => self::sanitize_css_value( $style['closeBackground'] ?? 'transparent', 'transparent' ),
				'--blablablocks-popup-editor-duration'    => max( 0.0, (float) ( $layout['animationDuration'] ?? 0.3 ) ) . 's',
			),
			$borders
		);
	}

	/**
	 * Format CSS custom properties for the preview shell.
	 *
	 * @since 0.1.0
	 *
	 * @param array $vars CSS variable map.
	 * @return string
	 */
	private static function format_editor_canvas_variables( array $vars ) {
		$css = '';

		foreach ( $vars as $property => $value ) {
			$css .= $property . ':' . $value . ';';
		}

		return $css;
	}

	/**
	 * Convert popup position keywords into flexbox alignment values.
	 *
	 * @since 0.1.0
	 *
	 * @param string $value Position keyword.
	 * @return string
	 */
	private static function get_flex_alignment( $value ) {
		if ( 'left' === $value || 'top' === $value ) {
			return 'flex-start';
		}

		if ( 'right' === $value || 'bottom' === $value ) {
			return 'flex-end';
		}

		return 'center';
	}

	/**
	 * Determine whether a flat border array contains a configured value.
	 *
	 * @param mixed $border Border array.
	 * @return bool
	 */
	private static function has_flat_border_value( $border ) {
		if ( ! is_array( $border ) ) {
			return false;
		}

		return '' !== (string) ( $border['color'] ?? '' ) ||
			'' !== (string) ( $border['style'] ?? '' ) ||
			'' !== (string) ( $border['width'] ?? '' );
	}

	/**
	 * Format a single border side shorthand.
	 *
	 * @param array $side Border side values.
	 * @return string
	 */
	private static function format_editor_border_side( array $side ) {
		$width = self::sanitize_css_value( $side['width'] ?? '1px', '1px' );
		$type  = in_array( $side['style'] ?? '', array( 'solid', 'dashed', 'dotted', 'double' ), true ) ? $side['style'] : 'solid';
		$color = self::sanitize_css_value( $side['color'] ?? '#dcdcde', '#dcdcde' );

		return $width . ' ' . $type . ' ' . $color;
	}

	/**
	 * Build popup border preview CSS variables supporting flat and split borders.
	 *
	 * @since 0.1.0
	 *
	 * @param array $style Style settings.
	 * @return array
	 */
	private static function get_editor_canvas_border_variables( array $style ) {
		$border    = is_array( $style['border'] ?? null ) ? $style['border'] : array();
		$sides     = array( 'top', 'right', 'bottom', 'left' );
		$has_split = false;

		foreach ( $sides as $side ) {
			if ( self::has_flat_border_value( $border[ $side ] ?? null ) ) {
				$has_split = true;
				break;
			}
		}

		if ( $has_split ) {
			$vars = array(
				'--blablablocks-popup-editor-border' => '0 solid transparent',
			);
			foreach ( $sides as $side ) {
				$vars[ '--blablablocks-popup-editor-border-' . $side ] = self::has_flat_border_value( $border[ $side ] ?? null )
					? self::format_editor_border_side( $border[ $side ] )
					: '0 solid transparent';
			}
			return $vars;
		}

		$base_border = '0 solid transparent';

		if ( self::has_flat_border_value( $border ) ) {
			$base_border = self::format_editor_border_side( $border );
		} elseif ( ! empty( $style['borderType'] ) && 'none' !== $style['borderType'] ) {
			$base_border = self::format_editor_border_side(
				array(
					'width' => $style['borderWidth'] ?? '1px',
					'style' => $style['borderType'],
					'color' => $style['borderColor'] ?? '#dcdcde',
				)
			);
		}

		return array(
			'--blablablocks-popup-editor-border'        => $base_border,
			'--blablablocks-popup-editor-border-top'    => $base_border,
			'--blablablocks-popup-editor-border-right'  => $base_border,
			'--blablablocks-popup-editor-border-bottom' => $base_border,
			'--blablablocks-popup-editor-border-left'   => $base_border,
		);
	}

	/**
	 * Sanitize an optional CSS value, preserving explicit empty/zero values.
	 *
	 * @param mixed  $value    Raw CSS value.
	 * @param string $fallback Default value when unset.
	 * @return string
	 */
	private static function sanitize_optional_css_value( $value, $fallback ) {
		if ( null === $value ) {
			return self::sanitize_css_value( $fallback, $fallback );
		}

		$normalized = '' === $value ? '0' : (string) $value;

		return self::sanitize_css_value( $normalized, $fallback );
	}

	/**
	 * Sanitize a CSS value for use in generated editor preview rules.
	 *
	 * @since 0.1.0
	 *
	 * @param string $value    Raw CSS value.
	 * @param string $fallback Fallback value.
	 * @return string
	 */
	private static function sanitize_css_value( $value, $fallback ) {
		// Preset tokens such as "var:preset|color|primary" are converted before validating.
		$value = self::resolve_css_tokens( (string) $value );

		if ( preg_match( '/^[#a-zA-Z0-9\s.,%()+*\/_-]+$/', $value ) ) {
			return $value;
		}

		return $fallback;
	}

	/**
	 * Resolve WordPress preset tokens into CSS variables.
	 *
	 * @since 0.1.0
	 *
	 * @param string $value Raw value.
	 * @return string
	 */
	private static function resolve_css_tokens( $value ) {
		return preg_replace_callback(
			'/var:preset\|(color|gradient|spacing)\|([a-zA-Z0-9_-]+)/',
			function ( $matches ) {
				return 'var(--wp--preset--' . sanitize_key( $matches[1] ) . '--' . sanitize_key( $matches[2] ) . ')';
			},
			$value
		);
	}
}
