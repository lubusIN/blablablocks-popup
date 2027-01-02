<?php
/**
 * Frontend popup rendering.
 *
 * @package BlaBlaBlocksPopup
 */

namespace BlaBlaBlocks_Popup;

use WP_Query;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Frontend popup output.
 *
 * @since 0.1.0
 */
final class Frontend {
	/**
	 * Query argument used when rendering the site as a popup editor preview backdrop.
	 *
	 * @var string
	 */
	const PREVIEW_BG_PARAM = 'blablablocks_popup_preview_bg';

	/**
	 * Cached candidate popups for the current request.
	 *
	 * @since 0.1.0
	 *
	 * @var \WP_Post[]|null
	 */
	private static $popups = null;

	/**
	 * Hide the admin bar when rendering inside the editor's live preview iframe.
	 *
	 * @param bool $show Whether to show the admin bar.
	 * @return bool
	 */
	public static function filter_admin_bar_for_preview( $show ) {
		if ( self::is_preview_background_request() ) {
			return false;
		}

		return $show;
	}

	/**
	 * Check whether the current request is loading the live preview backdrop iframe.
	 *
	 * @return bool
	 */
	private static function is_preview_background_request() {
		if ( ! is_user_logged_in() || ! current_user_can( 'edit_posts' ) ) {
			return false;
		}

		return (bool) filter_input( INPUT_GET, self::PREVIEW_BG_PARAM, FILTER_VALIDATE_BOOLEAN );
	}

	/**
	 * Enqueue frontend assets if any popup matches the current page.
	 *
	 * @since 0.2.0
	 */
	public static function enqueue_scripts() {
		if ( self::should_skip() || empty( self::get_popups() ) ) {
			return;
		}

		Assets::enqueue_frontend( self::script_data() );
	}

	/**
	 * Render candidate popups in the footer.
	 *
	 * @since 0.1.0
	 */
	public static function render_popups() {
		if ( self::should_skip() ) {
			return;
		}

		foreach ( self::get_popups() as $post ) {
			self::render_popup( $post );
		}
	}

	/**
	 * Check whether frontend execution should be skipped.
	 *
	 * @since 0.2.0
	 *
	 * @return bool
	 */
	private static function should_skip() {
		return is_admin() || wp_doing_ajax() || is_feed() || is_robots() || self::is_preview_background_request();
	}

	/**
	 * Render one popup.
	 *
	 * @since 0.1.0
	 *
	 * @param \WP_Post $post Popup post.
	 */
	private static function render_popup( $post ) {
		$settings = Settings::get( $post->ID );
		$classes  = array( 'blablablocks-popup', 'blablablocks-popup--hidden' );
		$context  = wp_interactivity_data_wp_context(
			array(
				'id'             => (string) $post->ID,
				'isOpen'         => false,
				'animationState' => 'hidden',
			),
			'blablablocks/popup'
		);

		if ( ! empty( $settings['style']['customClass'] ) ) {
			$classes[] = sanitize_html_class( $settings['style']['customClass'] );
		}

		// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- This intentionally invokes WordPress core's content filter.
		$content      = apply_filters( 'the_content', $post->post_content );
		$dialog_label = trim( get_the_title( $post ) );

		if ( '' === $dialog_label ) {
			$dialog_label = __( 'Popup', 'blablablocks-popup' );
		}

		$html = sprintf(
			'<div id="blablablocks-popup-%1$d" class="%2$s" data-blablablocks-popup data-popup-id="%1$d" data-settings="%3$s" data-state="hidden" data-wp-interactive="blablablocks/popup" %7$s data-wp-bind--data-state="context.animationState" data-wp-init="callbacks.initPopup" data-wp-on-window--keydown="actions.handlePopupKeydown" aria-hidden="true">' .
				'<div class="blablablocks-popup__overlay" data-popup-close data-wp-on--click="actions.closeCurrentPopup"></div>' .
				'<div class="blablablocks-popup__dialog" role="dialog" aria-modal="true" aria-label="%4$s" tabindex="-1">' .
					'<button type="button" class="blablablocks-popup__close" data-popup-close data-wp-on--click="actions.closeCurrentPopup" aria-label="%5$s">&times;</button>' .
					'<div class="blablablocks-popup__content">%6$s</div>' .
				'</div>' .
			'</div>',
			absint( $post->ID ),
			esc_attr( implode( ' ', $classes ) ),
			esc_attr( wp_json_encode( $settings ) ),
			esc_attr( $dialog_label ),
			esc_attr__( 'Close popup', 'blablablocks-popup' ),
			$content, // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			$context // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		);

		echo wp_interactivity_process_directives( $html ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
	}

	/**
	 * Get candidate popups for the current request.
	 *
	 * @since 0.2.0
	 *
	 * @return \WP_Post[]
	 */
	private static function get_popups() {
		if ( null !== self::$popups ) {
			return self::$popups;
		}

		$query = new WP_Query(
			array(
				'post_type'      => Plugin::POST_TYPE,
				'post_status'    => 'publish',
				'posts_per_page' => -1,
				'orderby'        => 'menu_order date',
				'order'          => 'DESC',
				'no_found_rows'  => true,
			)
		);

		self::$popups = array_values(
			array_filter(
				$query->posts,
				function ( $post ) {
					return self::matches_conditions( Settings::get( $post->ID ) );
				}
			)
		);

		return self::$popups;
	}

	/**
	 * Check server-side display conditions.
	 *
	 * @since 0.1.0
	 *
	 * @param array $settings Settings.
	 * @return bool
	 */
	private static function matches_conditions( array $settings ) {
		$conditions = $settings['conditions'];
		$current_id = get_queried_object_id();

		// Exclusions always win over inclusions, so they are checked first.
		if ( ! empty( $conditions['excludeFrontPage'] ) && is_front_page() ) {
			return false;
		}

		if ( $current_id && in_array( $current_id, array_map( 'absint', (array) $conditions['excludeIds'] ), true ) ) {
			return false;
		}

		if ( ! empty( $conditions['includeEntireSite'] ) ) {
			return true;
		}

		if ( ! empty( $conditions['includeFrontPage'] ) && is_front_page() ) {
			return true;
		}

		if ( ! empty( $conditions['includeSingular'] ) && is_singular() ) {
			$singular_type = sanitize_key( $conditions['includeSingularType'] ?? 'post' );
			// Fall back to the legacy shared ID list saved before per-type lists existed.
			$singular_ids = ! empty( $conditions['includeSingularIds'] ) ? (array) $conditions['includeSingularIds'] : (array) $conditions['includeIds'];

			if ( ! in_array( $singular_type, array( 'post', 'page' ), true ) || ! is_singular( $singular_type ) ) {
				return false;
			}

			return empty( $singular_ids ) || in_array( $current_id, array_map( 'absint', $singular_ids ), true );
		}

		if ( ! empty( $conditions['includeArchives'] ) && is_archive() ) {
			$archive_ids = ! empty( $conditions['includeArchiveIds'] ) ? (array) $conditions['includeArchiveIds'] : (array) $conditions['includeIds'];

			return self::matches_archive_conditions( $archive_ids, $current_id );
		}

		return $current_id && in_array( $current_id, array_map( 'absint', (array) $conditions['includeIds'] ), true );
	}

	/**
	 * Match taxonomy-qualified archive values while supporting legacy numeric IDs.
	 *
	 * @since 0.1.0
	 *
	 * @param array $archive_values Saved archive condition values.
	 * @param int   $current_id     Current queried-object ID.
	 * @return bool
	 */
	private static function matches_archive_conditions( array $archive_values, $current_id ) {
		if ( empty( $archive_values ) ) {
			return true;
		}

		// Only category and tag archives can be targeted by a taxonomy-qualified value.
		$taxonomy   = is_category() ? 'category' : ( is_tag() ? 'post_tag' : '' );
		$legacy_ids = array();
		$typed_ids  = array();

		foreach ( $archive_values as $value ) {
			// Plain numbers are legacy IDs saved before values were prefixed with a taxonomy.
			if ( is_numeric( $value ) ) {
				$legacy_ids[] = absint( $value );
				continue;
			}

			if ( preg_match( '/^(category|post_tag):(\d+)$/', (string) $value, $matches ) ) {
				$typed_ids[ $matches[1] ][] = absint( $matches[2] );
			}
		}

		if ( in_array( (int) $current_id, $legacy_ids, true ) ) {
			return true;
		}

		return $taxonomy && in_array(
			(int) $current_id,
			$typed_ids[ $taxonomy ] ?? array(),
			true
		);
	}

	/**
	 * Reset cached runtime state.
	 *
	 * @since 0.2.0
	 *
	 * @internal
	 */
	public static function reset_state() {
		self::$popups = null;
	}

	/**
	 * Frontend runtime data.
	 *
	 * @since 0.1.0
	 *
	 * @return array
	 */
	private static function script_data() {
		return array(
			'isLoggedIn' => is_user_logged_in(),
			'userRoles'  => is_user_logged_in() ? wp_get_current_user()->roles : array(),
			'homeUrl'    => home_url(),
		);
	}
}
