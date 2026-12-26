/*
 * BrigadeThemes – run every dashboard action without reloading the page.
 *
 * Shared by every BrigadeThemes plugin. Without JavaScript all forms and links still work the normal way.
 *
 * Page wrapper:  <div data-brigade-ajax-url="…/admin-ajax.php" data-brigade-nonce="…" data-brigade-prefix="bcr"
 *                     data-brigade-working="Working…" data-brigade-failed="…">
 * Settings form: <form data-brigade-ajax="bcr_save_settings" data-ajax-url data-saving data-saved data-failed>
 * Action form:   <form data-brigade-form[="ajax_action"]>   (else its hidden "action" field is used)
 * Action link:   <a data-brigade-link[="ajax_action"] href="admin-post.php?action=…&_wpnonce=…">  (its query is sent)
 * Tab link:      <a data-brigade-tab="settings" href="…&tab=settings">  (loads {prefix}_tab, keeps back/forward)
 * Busy label:    data-working="Running checks…" on a form or link.
 * Confirm first: data-brigade-confirm="Delete everything?" on a form or link (asks before sending).
 *
 * With BTDS on the page, messages are BTDS toasts, confirmations are BTDS dialogs, and leaving a screen
 * with unsaved changes asks first. data-btds-confirm-title and data-btds-confirm-action set the dialog's words.
 *
 * The server answers { success, data: { message, type, values, secrets, toggle, replace: {selector: html},
 * set: {selector: value}, remove: [selector], url } }.
 */
(function () {
	'use strict';

	if (window.brigadeAjax || !window.fetch || !window.FormData) {
		return;
	}
	window.brigadeAjax = true;

	var toastEl = null;
	var toastTimer = null;

	/** The BTDS copy of the plugin whose screen this is, if it has one. */
	function btds() {
		var w = document.querySelector('[data-brigade-ajax-url][data-btds]');
		return w && window.BTDS && window.BTDS[w.getAttribute('data-btds')];
	}

	/** Runs fn at once, or after the person agrees. */
	function confirmed(el, fn) {
		var question = el.getAttribute('data-brigade-confirm');
		if (!question) {
			fn();
			return;
		}
		var kit = btds();
		if (!kit) {
			if (window.confirm(question)) {
				fn();
			}
			return;
		}
		kit.confirm(question, {
			title: el.getAttribute('data-btds-confirm-title'),
			action: el.getAttribute('data-btds-confirm-action')
		}).then(function (ok) {
			if (ok) {
				fn();
			}
		});
	}

	function toast(type, text) {
		if (!text) {
			return;
		}
		var kit = btds();
		if (kit) {
			kit.toast(type, text);
			return;
		}
		if (!toastEl) {
			toastEl = document.createElement('div');
			toastEl.setAttribute('role', 'status');
			toastEl.setAttribute('aria-live', 'polite');
			document.body.appendChild(toastEl);
		}
		toastEl.className = 'brigade-toast is-' + type;
		toastEl.textContent = text;
		void toastEl.offsetWidth; // Restart the animation for repeated messages.
		toastEl.classList.add('is-visible');
		clearTimeout(toastTimer);
		toastTimer = setTimeout(function () {
			toastEl.classList.remove('is-visible');
		}, 'error' === type ? 8000 : 3500);
	}

	function rootOf(el) {
		return (el && el.closest && el.closest('[data-brigade-ajax-url]')) || document.querySelector('[data-brigade-ajax-url]');
	}

	function each(obj, fn) {
		Object.keys(obj || {}).forEach(function (key) {
			fn(key, obj[key]);
		});
	}

	function applyValues(form, values) {
		if (!form) {
			return;
		}
		each(values, function (name, value) {
			form.querySelectorAll('[name="' + name.replace(/"/g, '\\"') + '"]').forEach(function (field) {
				if (field.hasAttribute('data-secret') || /^(checkbox|radio|password|hidden|submit|button|file)$/.test(field.type)) {
					return;
				}
				field.value = value;
			});
		});
	}

	function updateSecrets(form, secrets) {
		if (!form) {
			return;
		}
		each(secrets, function (key, saved) {
			form.querySelectorAll('[data-secret="' + key + '"]').forEach(function (field) {
				field.value = '';
				field.placeholder = saved ? (field.getAttribute('data-saved-placeholder') || '') : (field.getAttribute('data-empty-placeholder') || '');
			});
			form.querySelectorAll('[data-secret-clear="' + key + '"]').forEach(function (box) {
				box.checked = false;
				(box.closest('label') || box).hidden = !saved;
			});
		});
	}

	function apply(info, form) {
		applyValues(form, info.values);
		updateSecrets(form, info.secrets);
		each(info.toggle, function (selector, visible) {
			document.querySelectorAll(selector).forEach(function (el) {
				el.hidden = !visible;
			});
		});
		each(info.replace, function (selector, html) {
			var target = document.querySelector(selector);
			if (!target) {
				return;
			}
			var tpl = document.createElement('template');
			tpl.innerHTML = String(html).trim();
			target.replaceWith(tpl.content);
		});
		each(info.set, function (selector, value) {
			document.querySelectorAll(selector).forEach(function (el) {
				el.value = value;
			});
		});
		(info.remove || []).forEach(function (selector) {
			document.querySelectorAll(selector).forEach(function (el) {
				el.remove();
			});
		});
		if (info.url) {
			history.replaceState(history.state, '', info.url);
		}
	}

	function send(root, data) {
		if (root && !data.has('_brigade_nonce')) {
			data.set('_brigade_nonce', root.getAttribute('data-brigade-nonce') || '');
		}
		return fetch(root.getAttribute('data-brigade-ajax-url'), { method: 'POST', credentials: 'same-origin', body: data })
			.then(function (response) {
				return response.json().catch(function () {
					return { success: false, data: {} };
				});
			});
	}

	function setBusy(el, busy, label) {
		if (!el) {
			return;
		}
		if (busy) {
			el.brigadeLabel = el.tagName === 'INPUT' ? el.value : el.innerHTML;
			if (el.tagName === 'INPUT' || el.tagName === 'BUTTON') {
				el.disabled = true;
			}
			if (label && !el.classList.contains('btds-btn--icon')) {
				if (el.tagName === 'INPUT') {
					el.value = label;
				} else {
					el.textContent = label;
				}
			}
			el.classList.add('is-busy');
			el.setAttribute('aria-busy', 'true');
		} else {
			var old = el.brigadeLabel;
			if (undefined !== old && el.isConnected) {
				if (el.tagName === 'INPUT') {
					el.value = old;
				} else {
					el.innerHTML = old; // The button's own markup, icon included.
				}
			}
			if (el.tagName === 'INPUT' || el.tagName === 'BUTTON') {
				el.disabled = false;
			}
			el.classList.remove('is-busy');
			el.removeAttribute('aria-busy');
		}
	}

	function run(root, data, opts) {
		var failed = (opts.form && opts.form.getAttribute('data-failed')) || root.getAttribute('data-brigade-failed') || 'Something went wrong. Please try again.';
		return send(root, data)
			.then(function (result) {
				var info = (result && result.data) || {};
				if (result && result.success) {
					if (opts.before) {
						opts.before(info);
					}
					var kit = btds();
					var restore = kit && opts.form ? kit.keepEdits(opts.form) : null;
					apply(info, opts.form);
					if (restore) {
						restore();
					}
					toast(info.type || 'success', info.message || opts.fallbackMessage || '');
					document.dispatchEvent(new CustomEvent('brigade:done', { detail: info }));
				} else {
					toast('error', info.message || failed);
				}
				return result;
			})
			.catch(function () {
				toast('error', failed);
			});
	}

	/* ---------- Forms (settings and actions) ---------- */

	document.addEventListener('submit', function (event) {
		var form = event.target;
		if (!form || !form.matches || event.defaultPrevented || !form.matches('form[data-brigade-ajax], form[data-brigade-form]')) {
			return;
		}
		var root = rootOf(form);
		var url = form.getAttribute('data-ajax-url') || (root && root.getAttribute('data-brigade-ajax-url'));
		if (!url) {
			return;
		}
		event.preventDefault();
		if (form.classList.contains('is-saving')) {
			return;
		}
		var button = event.submitter || form.querySelector('[type="submit"]');
		confirmed(form, function () {
			var data = new FormData(form);
			var action = form.getAttribute('data-brigade-ajax') || form.getAttribute('data-brigade-form') || data.get('action');
			data.set('action', action);
			var label = form.getAttribute('data-working') || form.getAttribute('data-saving') || (root && root.getAttribute('data-brigade-working'));

			form.classList.add('is-saving');
			form.setAttribute('aria-busy', 'true');
			setBusy(button, true, label);

			var ajaxRoot = root || form;
			if (!ajaxRoot.getAttribute('data-brigade-ajax-url')) {
				ajaxRoot = { getAttribute: function (n) { return n === 'data-brigade-ajax-url' ? url : null; } };
			}
			run(ajaxRoot, data, { form: form, fallbackMessage: form.getAttribute('data-saved') }).then(function (result) {
				form.classList.remove('is-saving');
				form.removeAttribute('aria-busy');
				setBusy(button, false);
				var kit = btds();
				if (kit && result && result.success && form.isConnected && form.hasAttribute('data-btds-guard')) {
					kit.markClean(form);
				}
			});
		});
	});

	/* ---------- Action links ---------- */

	document.addEventListener('click', function (event) {
		var link = event.target.closest && event.target.closest('a[data-brigade-link]');
		if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return;
		}
		var root = rootOf(link);
		if (!root) {
			return;
		}
		event.preventDefault();
		if (link.classList.contains('is-busy')) {
			return;
		}
		var go = function () {
			confirmed(link, function () {
				var data = new FormData();
				new URL(link.href, location.href).searchParams.forEach(function (value, key) {
					data.append(key, value);
				});
				if (link.getAttribute('data-brigade-link')) {
					data.set('action', link.getAttribute('data-brigade-link'));
				}
				setBusy(link, true, link.getAttribute('data-working'));
				run(root, data, {}).then(function () {
					setBusy(link, false);
				});
			});
		};
		var kit = btds();
		if (kit) {
			kit.leave(go);
		} else {
			go();
		}
	});

	/* ---------- Tabs ---------- */

	function markTab(root, tab) {
		root.querySelectorAll('[data-brigade-tab]').forEach(function (a) {
			var active = a.getAttribute('data-brigade-tab') === tab;
			a.classList.toggle('is-active', active);
			a.classList.toggle('nav-tab-active', active && a.classList.contains('nav-tab'));
			if (active) {
				a.setAttribute('aria-current', 'page');
			} else {
				a.removeAttribute('aria-current');
			}
		});
	}

	function loadTab(root, tab, href, push) {
		var content = root.querySelector('.brigade-tab-content');
		var data = new FormData();
		new URL(href, location.href).searchParams.forEach(function (value, key) {
			data.append(key, value);
		});
		data.set('action', root.getAttribute('data-brigade-prefix') + '_tab');
		data.set('tab', tab);
		if (content) {
			content.classList.add('is-loading');
		}
		markTab(root, tab);
		return run(root, data, {
			before: function () {
				if (push) {
					history.pushState({ brigadeTab: tab }, '', href);
				}
			}
		}).then(function (result) {
			var fresh = root.querySelector('.brigade-tab-content');
			if (fresh) {
				fresh.classList.remove('is-loading');
				var title = push && fresh.querySelector('h1');
				if (title) { // Screen readers announce the new screen, and it starts at the top.
					title.setAttribute('tabindex', '-1');
					title.focus({ preventScroll: true });
					window.scrollTo(0, 0);
				}
			}
			if (!result || !result.success) {
				// Fall back to a normal page load so the person still gets there.
				window.location.href = href;
			}
		});
	}

	document.addEventListener('click', function (event) {
		var link = event.target.closest && event.target.closest('a[data-brigade-tab]');
		if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return;
		}
		var root = rootOf(link);
		if (!root || !root.getAttribute('data-brigade-prefix')) {
			return;
		}
		event.preventDefault();
		if (link.classList.contains('is-active')) {
			return;
		}
		var open = function () {
			loadTab(root, link.getAttribute('data-brigade-tab'), link.href, true);
		};
		var kit = btds();
		if (kit) {
			kit.leave(open);
		} else {
			open();
		}
	});

	window.addEventListener('popstate', function (event) {
		var root = document.querySelector('[data-brigade-prefix]');
		if (root && event.state && event.state.brigadeTab) {
			loadTab(root, event.state.brigadeTab, location.href, false);
		}
	});

	document.addEventListener('DOMContentLoaded', function () {
		var root = document.querySelector('[data-brigade-prefix]');
		var active = root && root.querySelector('[data-brigade-tab].is-active, [data-brigade-tab].nav-tab-active');
		if (active) {
			history.replaceState({ brigadeTab: active.getAttribute('data-brigade-tab') }, '', location.href);
		}
	});
})();
