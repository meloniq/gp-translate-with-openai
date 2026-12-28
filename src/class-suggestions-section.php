<?php
/**
 * Suggestions Section class file.
 *
 * @package Meloniq\GpOpenaiTranslate
 */

namespace Meloniq\GpOpenaiTranslate;

/**
 * Suggestions Section class.
 */
class Suggestions_Section {

	/**
	 * Constructor.
	 *
	 * @return void
	 */
	public function __construct() {
		add_action( 'gp_pre_tmpl_load', array( $this, 'display_suggestions' ), 10, 1 );
	}

	/**
	 * Display suggestions.
	 *
	 * @param string $template The current template.
	 *
	 * @return void
	 */
	public function display_suggestions( $template ) {
		// Check if we are on the correct template.
		if ( 'translation-row-editor-actions' !== $template ) {
			return;
		}
		?>
		<div class="suggestions-wrapper">
		<details open class="suggestions__translation-memory">
			<summary><?php esc_html_e( 'Suggestions', 'gp-translate-with-openai' ); ?></summary>
			<p class="suggestions__loading-indicator">
				<?php esc_html_e( 'Loading', 'gp-translate-with-openai' ); ?>
				<span aria-hidden="true" class="suggestions__loading-indicator__icon"><span></span><span></span><span></span></span>
			</p>
		</details>
		</div>
		<?php
	}
}
