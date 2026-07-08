(function () {
	var defaultPath = "/iu/webguide/culture/c_cn.htm";
	var form = document.getElementById("compare-form");
	var input = document.getElementById("archive-path");
	var status = document.getElementById("compare-status");
	var frames = document.getElementById("frames");
	var originalFrame = document.getElementById("original-frame");
	var hdFrame = document.getElementById("hd-frame");
	var originalOpen = document.getElementById("original-open");
	var hdOpen = document.getElementById("hd-open");
	var modeButtons = document.querySelectorAll(".mode-tab");

	function sitePrefix() {
		var marker = "/compare/";
		var index = window.location.pathname.indexOf(marker);
		if (index >= 0) {
			return window.location.pathname.slice(0, index).replace(/\/$/, "");
		}

		return "";
	}

	function siteUrl(path) {
		var prefix = sitePrefix();
		var normalized = path.charAt(0) === "/" ? path : "/" + path;
		return window.location.origin + prefix + normalized;
	}

	function archivePathFromInput(value) {
		var raw = (value || "").trim();
		var prefix = sitePrefix();
		var url;
		var path;

		if (!raw) {
			return defaultPath;
		}

		try {
			url = new URL(raw, siteUrl("/"));
		} catch (error) {
			return defaultPath;
		}

		path = url.pathname;
		if (prefix && path.indexOf(prefix + "/iu/") === 0) {
			path = path.slice(prefix.length);
		}

		if (path.indexOf("/iu/") !== 0) {
			path = "/iu/" + path.replace(/^\/+/, "");
		}

		return path;
	}

	function frameBaseUrl(path) {
		var url = new URL(siteUrl(path));
		url.hash = "";
		url.search = "";
		if (!/\.[a-z0-9]+$/i.test(url.pathname)) {
			url.pathname = url.pathname.replace(/\/?$/, "/");
			return url.href;
		}

		url.pathname = url.pathname.slice(0, url.pathname.lastIndexOf("/") + 1);
		return url.href;
	}

	function rewriteArchiveUrl(value) {
		if (!value || value.indexOf("/iu/") !== 0) {
			return value;
		}

		return siteUrl(value);
	}

	function rewriteAbsoluteArchiveAttrs(doc) {
		var attrNames = ["href", "src", "action", "background"];
		attrNames.forEach(function (attrName) {
			var nodes = doc.querySelectorAll("[" + attrName + "]");
			Array.prototype.forEach.call(nodes, function (node) {
				node.setAttribute(attrName, rewriteArchiveUrl(node.getAttribute(attrName)));
			});
		});
	}

	function removeModernShell(doc) {
		var modernAssetSelector = [
			'link[rel~="stylesheet"][href*="/iu/site.css"]',
			'link[rel~="stylesheet"][href*="/iu/section.css"]',
			'link[rel~="stylesheet"][href*="?v=2026"]',
			'script[src*="/iu/site-nav.js"]'
		].join(",");
		var modernAssets = doc.querySelectorAll(modernAssetSelector);
		var viewport = doc.querySelectorAll('meta[name="viewport"], meta[name="Viewport"], meta[name="VIEWPORT"]');

		Array.prototype.forEach.call(modernAssets, function (node) {
			node.parentNode.removeChild(node);
		});
		Array.prototype.forEach.call(viewport, function (node) {
			node.parentNode.removeChild(node);
		});

		if (doc.body) {
			doc.body.removeAttribute("class");
		}
	}

	function restoreLegacyAssetNames(doc) {
		var attrs = ["href", "src", "background"];
		attrs.forEach(function (attrName) {
			var nodes = doc.querySelectorAll("[" + attrName + "]");
			Array.prototype.forEach.call(nodes, function (node) {
				var value = node.getAttribute(attrName);
				if (!value) {
					return;
				}

				node.setAttribute(attrName, value.replace(/\/iu\/webguide\/(wg(?:map|home|search|back))-hd\.png/gi, "/iu/webguide/$1.gif"));
			});
		});
	}

	function serializeForFrame(doc, path, mode) {
		var base = doc.createElement("base");
		base.href = frameBaseUrl(path);
		doc.head.insertBefore(base, doc.head.firstChild);

		if (mode === "original") {
			restoreLegacyAssetNames(doc);
			removeModernShell(doc);
		}

		rewriteAbsoluteArchiveAttrs(doc);

		return "<!doctype html>\n" + doc.documentElement.outerHTML;
	}

	function renderError(message) {
		return [
			"<!doctype html>",
			"<html><head><meta charset=\"utf-8\"><style>",
			"body{margin:0;padding:24px;background:#111;color:#f2edd9;font:16px/1.45 Arial,Helvetica,sans-serif}",
			"</style></head><body>",
			"<strong>Unable to render comparison.</strong><br>",
			message.replace(/[&<>]/g, function (char) {
				return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char];
			}),
			"</body></html>"
		].join("");
	}

	function setMode(mode) {
		frames.className = "frames " + mode;
		Array.prototype.forEach.call(modeButtons, function (button) {
			button.setAttribute("aria-pressed", button.getAttribute("data-mode") === mode ? "true" : "false");
		});
	}

	function updateUrl(path) {
		var url = new URL(window.location.href);
		url.searchParams.set("path", path);
		window.history.replaceState({}, "", url.href);
	}

	function loadComparison(path) {
		var requestUrl = siteUrl(path);
		var parser = new DOMParser();

		status.textContent = "Loading " + path + "...";
		input.value = path;
		originalOpen.href = requestUrl;
		hdOpen.href = requestUrl;
		updateUrl(path);

		fetch(requestUrl, { cache: "no-cache" })
			.then(function (response) {
				if (!response.ok) {
					throw new Error(response.status + " " + response.statusText);
				}
				return response.text();
			})
			.then(function (html) {
				var originalDoc = parser.parseFromString(html, "text/html");
				var hdDoc = parser.parseFromString(html, "text/html");
				originalFrame.srcdoc = serializeForFrame(originalDoc, path, "original");
				hdFrame.srcdoc = serializeForFrame(hdDoc, path, "hd");
				status.textContent = "Comparing " + path;
			})
			.catch(function (error) {
				var message = path + " could not be loaded: " + error.message;
				originalFrame.srcdoc = renderError(message);
				hdFrame.srcdoc = renderError(message);
				status.textContent = message;
			});
	}

	form.addEventListener("submit", function (event) {
		event.preventDefault();
		loadComparison(archivePathFromInput(input.value));
	});

	Array.prototype.forEach.call(modeButtons, function (button) {
		button.addEventListener("click", function () {
			setMode(button.getAttribute("data-mode"));
		});
	});

	loadComparison(archivePathFromInput(new URL(window.location.href).searchParams.get("path")));
}());
