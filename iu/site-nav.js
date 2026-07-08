(function () {
	if (document.querySelector(".iu-site-header")) {
		return;
	}

	function ready(callback) {
		if (document.body) {
			callback();
			return;
		}

		document.addEventListener("DOMContentLoaded", callback, { once: true });
	}

	function archiveBase() {
		var script = document.currentScript;
		var src = script && script.src ? script.src : "";
		var marker = "/iu/site-nav.js";
		var markerIndex = src.indexOf(marker);

		if (markerIndex >= 0) {
			return src.slice(0, markerIndex) + "/iu/";
		}

		return "/iu/";
	}

	function appendLink(nav, href, label, iconName) {
		var link = document.createElement("a");
		var icon = document.createElement("span");
		var text = document.createElement("span");

		link.href = href;
		icon.className = "iu-site-header__icon iu-site-header__icon--" + iconName;
		icon.setAttribute("aria-hidden", "true");
		text.className = "iu-site-header__label";
		text.appendChild(document.createTextNode(label));
		link.appendChild(icon);
		link.appendChild(text);
		nav.appendChild(link);
	}

	var deadArchiveTargets = {
		"/iu/online/dmcall/": true,
		"/iu/online/reviews/games/drowngod/DgPatch5.exe": true,
		"/iu/online/unamail/": true,
		"/iu/webguide/entertain/e_afh.htm": true,
		"/iu/webguide/entertain/e_cmsa.htm": true,
		"/iu/webguide/entertain/e_dtgsa.htm": true,
		"/iu/webguide/entertain/e_mlinkskey.htm": true,
		"/iu/webguide/entertain/e_ntsgr.htm": true,
		"/iu/webguide/read/r_ba.htm": true,
		"/iu/webguide/read/r_cv.htm": true,
		"/iu/webguide/rec/rc_bandjhm.htm": true,
		"/iu/webguide/rec/rc_darinha.htm": true,
		"/iu/webguide/rec/rc_elecpost.htm": true,
		"/iu/webguide/rec/rc_fruitgame.htm": true,
		"/iu/webguide/rec/rc_hoslime.htm": true,
		"/iu/webguide/rec/rc_httiyhab.htm": true,
		"/iu/webguide/rec/rc_mtbrev.htm": true,
		"/iu/webguide/rec/rc_ttaogtue.htm": true,
		"/iu/webguide/tech/tc_anawbap.htm": true,
		"/iu/webguide/tech/tc_chotn.htm": true,
		"/iu/webguide/tech/tc_emblaze.htm": true,
		"/iu/webguide/tech/tc_fos.htm": true,
		"/iu/webguide/tech/tc_gmsc.htm": true,
		"/iu/webguide/tech/tc_jbcp.htm": true,
		"/iu/webguide/tech/tc_ttwttyh.htm": true,
		"/iu/webguide/tunes/tune_.bhphtm": true,
		"/iu/webguide/tunes/tune_sohp.htm": true,
		"/iu/webguide/tunes/tune_ulhp.htm": true,
		"/iu/webguide/tunes/tunerocktrop.htm": true
	};

	function normalizeArchivePath(pathname) {
		return pathname
			.replace(/^\/InternetUnderground\/iu\//, "/iu/")
			.replace(/\/index\.html?$/i, "/");
	}

	function markDeadArchiveLinks() {
		var links = document.querySelectorAll("a[href]");
		Array.prototype.forEach.call(links, function (link) {
			var url;
			var path;
			var flag;
			var label;

			try {
				url = new URL(link.getAttribute("href"), window.location.href);
			} catch (error) {
				return;
			}

			if (url.origin !== window.location.origin) {
				return;
			}

			path = normalizeArchivePath(url.pathname);
			if (!deadArchiveTargets[path] || link.getAttribute("data-iu-dead-link") === "true") {
				return;
			}

			label = (link.textContent || link.getAttribute("href") || "Link").replace(/\s+/g, " ").trim();
			link.classList.add("iu-dead-link");
			link.setAttribute("data-iu-dead-link", "true");
			link.setAttribute("aria-label", label + " (archived target missing)");
			link.title = link.title ? link.title + " - Archived target missing" : "Archived target missing";

			flag = document.createElement("span");
			flag.className = "iu-dead-link__flag";
			flag.setAttribute("aria-hidden", "true");
			flag.appendChild(document.createTextNode("missing"));
			link.appendChild(flag);
		});
	}

	function ensureStyles() {
		if (document.getElementById("iu-site-header-styles")) {
			return;
		}

		var hasSiteCss = document.querySelector('link[href*="/iu/site.css"], link[href*="site.css"]');
		if (hasSiteCss) {
			return;
		}

		var style = document.createElement("style");
		style.id = "iu-site-header-styles";
		style.textContent = [
			".iu-skip-link{position:absolute;top:8px;left:8px;z-index:10000;padding:8px 10px;background:#f6d24a;color:#080808;font:700 14px/1 Arial,Helvetica,sans-serif;text-decoration:none;transform:translateY(-160%);}",
			".iu-skip-link:focus{transform:translateY(0);}",
			"a.iu-dead-link{color:#c9c9c9!important;text-decoration-line:underline;text-decoration-style:wavy;text-decoration-color:#f6d24a;}",
			".iu-dead-link__flag{display:inline-block;margin-left:.35em;padding:.05em .35em;border:1px solid currentColor;background:#111;color:#f6d24a;font:700 .72em/1.4 Arial,Helvetica,sans-serif;text-transform:uppercase;vertical-align:baseline;white-space:nowrap;}",
			".iu-site-header{position:sticky;top:0;z-index:9999;border-bottom:2px solid #c43903;background:#070707;box-shadow:0 8px 22px rgba(0,0,0,.4);color:#f6d24a;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.2;}",
			".iu-site-header__inner{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:14px;max-width:1120px;margin:0 auto;padding:8px 12px;}",
			".iu-site-header__brand{grid-column:2;color:#f6d24a;font-weight:900;text-decoration:none;text-transform:uppercase;letter-spacing:0;text-align:center;text-shadow:2px 2px 0 #000,3px 3px 0 #7b1f06;}",
			".iu-site-header__nav{grid-column:3;display:flex;flex-wrap:wrap;align-items:center;gap:5px;justify-content:flex-end;}",
			".iu-site-header__nav a{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:5px 8px;border:2px solid #6f6f6f;border-top-color:#f5f5f5;border-left-color:#f5f5f5;background:#c9c9c9;color:#070707;font-weight:700;text-decoration:none;box-shadow:1px 1px 0 #000;}",
			".iu-site-header__icon{position:relative;display:inline-block;width:15px;height:15px;flex:0 0 15px;background:#111;border:1px solid #000;box-shadow:inset 1px 1px 0 rgba(255,255,255,.55);}",
			".iu-site-header__icon--home{background:linear-gradient(135deg,transparent 0 32%,#d7261e 33% 48%,transparent 49%),linear-gradient(#f6d24a 0 0) 4px 7px/7px 6px no-repeat,#2f5fb3;}",
			".iu-site-header__icon--current{background:linear-gradient(#fff 0 0) 3px 3px/9px 9px no-repeat,linear-gradient(#222 0 0) 5px 5px/5px 1px no-repeat,linear-gradient(#222 0 0) 5px 8px/5px 1px no-repeat,#1f9f65;}",
			".iu-site-header__icon--archives{background:linear-gradient(#f6d24a 0 0) 2px 4px/11px 8px no-repeat,linear-gradient(#c43903 0 0) 2px 3px/6px 2px no-repeat,#5b3b16;}",
			".iu-site-header__brand:focus,.iu-site-header__brand:hover,.iu-site-header__nav a:focus,.iu-site-header__nav a:hover{background:#c43903;color:#fff;outline:2px solid #f6d24a;outline-offset:1px;}",
			".iu-content-anchor{display:block;position:relative;top:-56px;visibility:hidden;}",
			"@media (max-width:760px){.iu-site-header{position:static}.iu-site-header__inner{display:flex;align-items:stretch;flex-direction:column;gap:8px}.iu-site-header__brand{font-size:16px}.iu-site-header__nav{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));justify-content:stretch}.iu-site-header__nav a{justify-content:center;text-align:center}}"
		].join("");

		document.head.appendChild(style);
	}

	ready(function () {
		ensureStyles();
		var base = archiveBase();
		var fragment = document.createDocumentFragment();
		var skip = document.createElement("a");
		var header = document.createElement("header");
		var inner = document.createElement("div");
		var brand = document.createElement("a");
		var nav = document.createElement("nav");
		var anchor = document.createElement("span");

		skip.className = "iu-skip-link";
		skip.href = "#iu-content";
		skip.appendChild(document.createTextNode("Skip to content"));

		header.className = "iu-site-header";
		header.setAttribute("role", "banner");

		inner.className = "iu-site-header__inner";

		brand.className = "iu-site-header__brand";
		brand.href = base;
		brand.appendChild(document.createTextNode("INTERNET UNDERGROUND"));

		nav.className = "iu-site-header__nav";
		nav.setAttribute("aria-label", "Site navigation");

		appendLink(nav, base + "home.htm", "Home", "home");
		appendLink(nav, base + "current/", "Current", "current");
		appendLink(nav, base + "archive/", "Archives", "archives");

		anchor.className = "iu-content-anchor";
		anchor.id = "iu-content";
		anchor.setAttribute("aria-hidden", "true");

		inner.appendChild(brand);
		inner.appendChild(nav);
		header.appendChild(inner);
		fragment.appendChild(skip);
		fragment.appendChild(header);
		fragment.appendChild(anchor);
		document.body.insertBefore(fragment, document.body.firstChild);
		markDeadArchiveLinks();
	});
}());
