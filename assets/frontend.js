/* global $gp */
(function ($) {
	/**
	 * Stores (caches) the OpenAI suggestions that has already been queried,
	 * to avoid making the query another time. The key is the originalId.
	 *
	 * @type {array}
	 */
	var OpenAITMSuggestionRequested = [];

	/**
	 * Requests the suggestions from an external system, stores them in the cache and appended them to the container.
	 * If the suggestions are already in the cache, they are appended to the container.
	 *
	 * @param {object} $container The container where the suggestions will be stored.
	 * @param {number} originalId The ID of the original string.
	 *
	 * @return {void}
	 */
	function fetchSuggestions($container, originalId) {
		var cachedSuggestion = getTheSuggestionFromTheCache(originalId);
		if (cachedSuggestion) {
			$container.removeClass('fetching');
			$container.find('.suggestions__loading-indicator').remove();
			// Checks if the suggestions of a certain type are in the container.
			if ($container.find('.translation-suggestion.with-tooltip.openai').length > 0) {
				return;
			}

			$container.append(cachedSuggestion);
			removeNoSuggestionsMessage($container);
			return;
		}
		// Store a string with a space to avoid making the same request another time.
		storeTheSuggestionInTheCache(originalId, ' ');
		var xhr = $.ajax({
			url: gpoai_translate.ajaxurl,
			data: {
				'action': 'gpoai_translate',
				'locale': gpoai_translate.locale,
				'nonce': gpoai_translate.nonce,
				'original_id': originalId
			},
			type: 'post',
			dataType: 'json',
			cache: false,
		});

		xhr.done(function (response) {
			$container.find('.suggestions__loading-indicator').remove();
			if (response.success) {
				$container.append(response.data);
				storeTheSuggestionInTheCache(originalId, response.data);
				removeNoSuggestionsMessage($container);
			} else {
				$container.append($('<span/>', { 'text': gpoai_translate.text.error_loading }));
			}
			$container.addClass('initialized');
		});

		xhr.fail(function () {
			$container.find('.suggestions__loading-indicator').remove();
			$container.append($('<span/>', { 'text': gpoai_translate.text.error_loading }));
			$container.addClass('initialized');
		});

		xhr.always(function () {
			$container.removeClass('fetching');
		});
	}

	/**
	 * Gets the suggestions for the first row and stores them in the local cache.
	 *
	 * @return {void}
	 */
	function getSuggestionsForTheFirstRow() {
		var firstEditor = $('#translations').find('.editor').first();
		var row_id = firstEditor.closest('tr').attr('row');
		if (!row_id) {
			return;
		}
		firstEditor.row_id = row_id;
		firstEditor.original_id = $gp.editor.original_id_from_row_id(row_id);
		maybeFetchExternalSuggestions(firstEditor);
	}

	/**
	 * Gets a suggestion from the local cache.
	 *
	 * @param {number} originalId The ID of the original string.
	 *
	 * @return {string|boolean}  The suggestion if it is in the cache, false otherwise.
	 */
	function getTheSuggestionFromTheCache(originalId) {
		if (!(originalId in OpenAITMSuggestionRequested)) {
			return false;
		}
		return OpenAITMSuggestionRequested[originalId];
	}

	/**
	 * Stores the suggestion in the local cache (JavaScript variables).
	 *
	 * @param {number} originalId The ID of the original string.
	 * @param {string} suggestion The suggestion to store.
	 *
	 * @return {void}
	 */
	function storeTheSuggestionInTheCache(originalId, suggestion) {
		OpenAITMSuggestionRequested[originalId] = suggestion;
	}

	/**
	 * Gets the suggestions from an external service.
	 *
	 * @param {object} editor The editor.
	 *
	 * @return {void}
	 */
	function maybeFetchExternalSuggestions(editor) {
		var $container = editor.find('.suggestions__translation-memory');
		if (!$container.length) {
			return;
		}

		var originalId = editor.original_id;

		fetchSuggestions($container, originalId);
	}

	/**
	 * Removes the "No suggestions" message if there are suggestions.
	 *
	 * This is needed because the suggestions are loaded asynchronously.
	 *
	 * @param {object} $container The container where the suggestions are stored.
	 *
	 * @return {void}
	 */
	function removeNoSuggestionsMessage($container) {
		var hasSuggestions = $container.find('.translation-suggestion').length > 0;
		if (hasSuggestions) {
			$container.find('.no-suggestions').hide();
		} else {
			removeNoSuggestionsDuplicateMessage($container);
		}
	}

	/**
	 * Removes duplicate "No suggestions" messages.
	 *
	 * @param {object} $container The container where the suggestions are stored.
	 *
	 * @return {void}
	 */
	function removeNoSuggestionsDuplicateMessage($container) {
		var $html = $($container);
		var $paragraphs = $html.find('p');
		var uniqueParagraphs = [];

		$paragraphs.each(function () {
			var paragraphText = $(this).text().trim();

			if (uniqueParagraphs.indexOf(paragraphText) === -1) {
				uniqueParagraphs.push(paragraphText);
			} else {
				$(this).remove();
			}
		});
	}

	/**
	 * Copies the suggestion to the active textarea.
	 *
	 * @param {object} event The click event.
	 *
	 * @return {void}
	 */
	function copySuggestion(event) {
		if ('A' === event.target.tagName) {
			return;
		}

		var $el = $(this).closest('.translation-suggestion');
		var $translation = $el.find('.translation-suggestion__translation-raw');
		if (!$translation.length) {
			return;
		}

		var $activeTextarea = $gp.editor.current.find('.textareas textarea');
		if (!$activeTextarea.length) {
			return;
		}

		$activeTextarea.val($translation.text()).focus();

		// Trigger input event for autosize().
		var event = new Event('input');
		$activeTextarea[0].dispatchEvent(event);
	}

	$gp.editor.show = (function (original) {
		return function () {
			original.apply($gp.editor, arguments);
			maybeFetchExternalSuggestions($gp.editor.current);
			var nextEditor = $gp.editor.current.nextAll('tr.editor').first();
			if (nextEditor.length) {
				var row_id = nextEditor.closest('tr').attr('row');
				nextEditor.row_id = row_id;
				nextEditor.original_id = $gp.editor.original_id_from_row_id(row_id);
				maybeFetchExternalSuggestions(nextEditor);
			}
		};
	})($gp.editor.show);

	$gp.editor.install_hooks = (function (original) {
		return function () {
			original();

			$($gp.editor.table).on('click', '.translation-suggestion', copySuggestion);
			$(document).ready(function () {
				getSuggestionsForTheFirstRow();
			});
		};
	})($gp.editor.install_hooks);

})(jQuery);
