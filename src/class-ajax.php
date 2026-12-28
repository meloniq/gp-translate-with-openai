<?php
/**
 * Ajax class file.
 *
 * @package Meloniq\GpOpenaiTranslate
 */

namespace Meloniq\GpOpenaiTranslate;

use GP;

/**
 * Ajax class.
 */
class Ajax {

	/**
	 * Constructor.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'wp_ajax_gpoai_translate', array( $this, 'translate' ), 10 );
	}

	/**
	 * Translate a string.
	 *
	 * @return void
	 */
	public function translate() {
		global $gpoai_translate;

		if ( ! isset( $gpoai_translate ) ) {
			wp_send_json(
				array(
					'success' => false,
					'error'   => array(
						'message' => 'GlotPress not yet loaded.',
						'reason'  => '',
					),
				)
			);
		}

		if ( ! isset( $_POST['locale'] ) ) {
			wp_send_json(
				array(
					'success' => false,
					'error'   => array(
						'message' => 'Missing parameter locale.',
						'reason'  => '',
					),
				)
			);
		}

		if ( ! isset( $_POST['original_id'] ) ) {
			wp_send_json(
				array(
					'success' => false,
					'error'   => array(
						'message' => 'Missing parameter original_id.',
						'reason'  => '',
					),
				)
			);
		}

		if ( ! isset( $_POST['nonce'] ) ) {
			wp_send_json(
				array(
					'success' => false,
					'error'   => array(
						'message' => 'Missing nonce.',
						'reason'  => '',
					),
				)
			);
		}

		$nonce = sanitize_text_field( wp_unslash( $_POST['nonce'] ) );
		if ( ! wp_verify_nonce( $nonce, 'gpoai_nonce' ) ) {
			wp_send_json(
				array(
					'success' => false,
					'error'   => array(
						'message' => 'Invalid nonce.',
						'reason'  => '',
					),
				)
			);
		}

		$locale      = sanitize_text_field( wp_unslash( $_POST['locale'] ) );
		$original_id = sanitize_text_field( wp_unslash( $_POST['original_id'] ) );

		$original = GP::$original->get( $original_id );
		if ( ! $original ) {
			wp_send_json(
				array(
					'success' => false,
					'error'   => array(
						'message' => 'Original string not found.',
						'reason'  => '',
					),
				)
			);
		}
		$string = $original->singular;

		$translate  = Translate::instance();
		$new_string = $translate->translate( $string, $locale );

		if ( is_wp_error( $new_string ) ) {
			$response = array(
				'success' => false,
				'error'   => array(
					'message' => $new_string->get_error_message(),
					'reason'  => $new_string->get_error_data(),
				),
			);
			wp_send_json( $response );
		}

		$suggestions = array(
			array(
				'translation' => $new_string,
			),
		);

		wp_send_json_success(
			gp_tmpl_get_output(
				'translation-memory-suggestions',
				array( 'suggestions' => $suggestions ),
				GPOAI_PLUGIN_PATH . '/templates/'
			)
		);
	}
}
