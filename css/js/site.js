(function () {
	'use strict';

	var burger = document.querySelector('.site-nav-burger');
	var menu = document.querySelector('.site-nav-menu');

	function closeMenu() {
		if (!menu) return;
		menu.classList.remove('is-open');
		if (burger) burger.setAttribute('aria-expanded', 'false');
	}

	if (burger && menu) {
		burger.addEventListener('click', function () {
			var open = menu.classList.toggle('is-open');
			burger.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
	}

	var homeLink = document.querySelector('.home-link');
	if (homeLink) {
		homeLink.addEventListener('click', function (e) {
			e.preventDefault();
			window.scrollTo({ top: 0, behavior: 'smooth' });
			history.replaceState(null, '', location.pathname);
			closeMenu();
			document.querySelectorAll('.nav-link').forEach(function (a) { a.classList.remove('active'); });
		});
	}

	document.querySelectorAll('.nav-link[data-target]').forEach(function (a) {
		a.addEventListener('click', function (e) {
			var id = a.dataset.target;
			var el = document.getElementById(id);
			if (!el) return;
			e.preventDefault();
			var top = el.getBoundingClientRect().top + window.scrollY - 72;
			window.scrollTo({ top: top, behavior: 'smooth' });
			history.replaceState(null, '', '#' + id);
			closeMenu();
		});
	});

	function onScroll() {
		var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
		var current = '';
		sections.forEach(function (s) {
			if (s.getBoundingClientRect().top <= 120) current = s.id;
		});
		document.querySelectorAll('.nav-link[data-target]').forEach(function (a) {
			a.classList.toggle('active', a.dataset.target === current);
		});
	}
	window.addEventListener('scroll', onScroll, { passive: true });
	onScroll();

	/* ---- footnote-style margin notes ---- */

	var pairs = [];

	function buildNotes() {
		var grid = document.querySelector('.page-grid');
		if (!grid) return;
		var rail = grid.querySelector('.margin-rail');
		if (!rail) return;
		rail.innerHTML = '';
		grid.querySelectorAll('.mn-inline').forEach(function (n) { n.remove(); });
		grid.querySelectorAll('a.margin-note .fn').forEach(function (n) { n.remove(); });
		pairs = [];

		var links = Array.prototype.slice.call(grid.querySelectorAll('a.margin-note'));
		var lists = new Map();

		links.forEach(function (a, i) {
			var n = i + 1;
			var text = a.dataset.note || '';

			var sup = document.createElement('sup');
			sup.className = 'fn';
			sup.textContent = n;
			a.appendChild(sup);

			var note = document.createElement('div');
			note.className = 'mn';
			var num = document.createElement('span');
			num.className = 'num';
			num.textContent = n;
			note.appendChild(num);
			note.appendChild(document.createTextNode(text));
			rail.appendChild(note);

			var p = a.closest('p') || a.parentElement;
			var list = lists.get(p);
			if (!list) {
				list = document.createElement('ol');
				list.className = 'mn-inline';
				p.insertAdjacentElement('afterend', list);
				lists.set(p, list);
			}
			var li = document.createElement('li');
			var liNum = document.createElement('span');
			liNum.className = 'num';
			liNum.textContent = n;
			li.appendChild(liNum);
			li.appendChild(document.createTextNode(text));
			list.appendChild(li);

			var flash = function (on) {
				note.classList.toggle('flash', on);
				sup.classList.toggle('flash', on);
			};
			['mouseenter', 'focus'].forEach(function (ev) {
				a.addEventListener(ev, function () { flash(true); });
				note.addEventListener(ev, function () { flash(true); });
			});
			['mouseleave', 'blur'].forEach(function (ev) {
				a.addEventListener(ev, function () { flash(false); });
				note.addEventListener(ev, function () { flash(false); });
			});
			a.addEventListener('click', function (e) {
				if (a.getAttribute('href') === '#') e.preventDefault();
				flash(true);
				setTimeout(function () { flash(false); }, 900);
			});

			pairs.push({ sup: sup, note: note });
		});

		layoutNotes();
	}

	function layoutNotes() {
		var rail = document.querySelector('.margin-rail');
		if (!rail || !pairs.length) return;
		var railTop = rail.getBoundingClientRect().top;
		var lastBottom = -Infinity;
		pairs.forEach(function (pair) {
			var line = pair.sup.parentElement.getClientRects();
			var r = line[line.length - 1] || pair.sup.getBoundingClientRect();
			var top = r.top - railTop;
			if (top < lastBottom + 8) top = lastBottom + 8;
			pair.note.style.top = top + 'px';
			lastBottom = top + pair.note.offsetHeight;
		});
	}

	buildNotes();
	window.addEventListener('resize', layoutNotes);
	if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutNotes);
	setTimeout(layoutNotes, 300);
})();
