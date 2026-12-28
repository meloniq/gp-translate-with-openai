<?php
/**
 * Translation Memory Suggestions template file.
 *
 * @package Meloniq\GpOpenaiTranslate
 */

if ( empty( $suggestions ) ) {
	echo '<p class="no-suggestions">' . esc_html__( 'No suggestions.', 'gp-openai-translate' ) . '</p>';
} else {
	echo '<ul class="suggestions-list">';
	foreach ( $suggestions as $suggestion ) {
		echo '<li>';
		echo '<div class="translation-suggestion with-tooltip openai" tabindex="0" data-suggestion-source="openai" role="button" aria-pressed="false" aria-label="' . esc_html__( 'Copy translation', 'gp-openai-translate' ) . '">';
			echo '<span class="openai-suggestion__score">' . esc_html__( 'OpenAI', 'gp-openai-translate' ) . '</span>';
			echo '<span class="translation-suggestion__translation">';
			// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- esc_translation() escapes the markup and double-encodes existing entities so the translation renders exactly as written.
			echo esc_translation( $suggestion['translation'] );
			echo '</span>';

			// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- esc_translation() escapes the markup and double-encodes existing entities so the translation renders exactly as written.
			echo '<span aria-hidden="true" class="translation-suggestion__translation-raw">' . esc_translation( $suggestion['translation'] ) . '</span>';

			echo '<button type="button" class="button is-small copy-suggestion">' . esc_html__( 'Copy', 'gp-openai-translate' ) . '</button>';
		echo '</div>';
		echo '</li>';
	}
	echo '</ul>';
}
