(function () {
	var form = document.getElementById("iu-search-form");
	var input = document.getElementById("iu-search-query");
	var status = document.getElementById("iu-search-status");
	var results = document.getElementById("iu-search-results");
	var indexPromise;

	function sitePrefix() {
		var marker = "/iu/search/";
		var index = window.location.pathname.indexOf(marker);
		if (index > 0) {
			return window.location.pathname.slice(0, index);
		}
		return "";
	}

	function siteUrl(path) {
		return sitePrefix() + path;
	}

	function escapeHtml(value) {
		return value.replace(/[&<>"']/g, function (char) {
			return {
				"&": "&amp;",
				"<": "&lt;",
				">": "&gt;",
				"\"": "&quot;",
				"'": "&#39;"
			}[char];
		});
	}

	function termsFromQuery(query) {
		var seen = {};
		return query
			.toLowerCase()
			.split(/[^a-z0-9]+/i)
			.filter(function (term) {
				if (term.length < 2 || seen[term]) {
					return false;
				}
				seen[term] = true;
				return true;
			});
	}

	function loadIndex() {
		if (!indexPromise) {
			indexPromise = fetch(siteUrl("/iu/search/search-index.json"), { cache: "default" })
				.then(function (response) {
					if (!response.ok) {
						throw new Error(response.status + " " + response.statusText);
					}
					return response.json();
				});
		}
		return indexPromise;
	}

	function scorePage(page, terms) {
		var title = page.title.toLowerCase();
		var url = page.url.toLowerCase();
		var text = page.text.toLowerCase();
		var score = 0;
		var missing = false;

		terms.forEach(function (term) {
			var titleHits = title.split(term).length - 1;
			var urlHits = url.split(term).length - 1;
			var textHits = text.split(term).length - 1;
			if (titleHits === 0 && urlHits === 0 && textHits === 0) {
				missing = true;
				return;
			}
			score += titleHits * 30;
			score += urlHits * 12;
			score += Math.min(textHits, 12) * 4;
		});

		return missing ? 0 : score;
	}

	function snippet(page, terms) {
		var text = page.text;
		var lower = text.toLowerCase();
		var first = -1;

		terms.some(function (term) {
			first = lower.indexOf(term);
			return first >= 0;
		});

		if (first < 0) {
			first = 0;
		}

		var start = Math.max(0, first - 90);
		var end = Math.min(text.length, first + 230);
		var value = text.slice(start, end);
		if (start > 0) {
			value = "..." + value;
		}
		if (end < text.length) {
			value += "...";
		}

		value = escapeHtml(value);
		terms.forEach(function (term) {
			var pattern = new RegExp("(" + term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
			value = value.replace(pattern, "<mark>$1</mark>");
		});
		return value;
	}

	function renderResults(query, index) {
		var terms = termsFromQuery(query);
		var matches;

		results.innerHTML = "";
		if (terms.length === 0) {
			status.textContent = "Enter at least two characters to search " + index.count + " internal pages.";
			return;
		}

		matches = index.pages
			.map(function (page) {
				return { page: page, score: scorePage(page, terms) };
			})
			.filter(function (match) {
				return match.score > 0;
			})
			.sort(function (a, b) {
				if (b.score !== a.score) {
					return b.score - a.score;
				}
				return a.page.title.localeCompare(b.page.title);
			})
			.slice(0, 50);

		status.textContent = matches.length
			? "Showing " + matches.length + " result" + (matches.length === 1 ? "" : "s") + " for \"" + query + "\"."
			: "No internal pages matched \"" + query + "\".";

		results.innerHTML = matches.map(function (match) {
			var page = match.page;
			var href = siteUrl(page.url);
			return [
				"<li class=\"search-result\">",
				"<a href=\"", escapeHtml(href), "\">", escapeHtml(page.title), "</a>",
				"<div class=\"search-result__url\">", escapeHtml(page.url), "</div>",
				"<p class=\"search-result__snippet\">", snippet(page, terms), "</p>",
				"</li>"
			].join("");
		}).join("");
	}

	function setQuery(query) {
		var url = new URL(window.location.href);
		if (query) {
			url.searchParams.set("q", query);
		} else {
			url.searchParams.delete("q");
		}
		window.history.replaceState({}, "", url.href);
	}

	function search(query) {
		query = query.trim();
		input.value = query;
		setQuery(query);
		status.textContent = "Loading archive index...";
		loadIndex()
			.then(function (index) {
				renderResults(query, index);
			})
			.catch(function (error) {
				status.textContent = "Search index could not be loaded: " + error.message;
			});
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		search(input.value);
	});

	search(new URL(window.location.href).searchParams.get("q") || "");
}());
