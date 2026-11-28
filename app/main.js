// HomeLedger — hash router and all of the book's interactions.
// Pages: #/ dashboard, #/entries, #/goals, #/rule (the 50/30/20 view).
// One delegated listener set on <main> handles every control the views
// render — add/delete entry, filter chips, add money to a goal, new
// goal — and each change simply re-renders the current page from state.

window.Main = (function () {
  var routes = {
    '/': Views.dashboard,
    '/entries': Views.entries,
    '/goals': Views.goals,
    '/rule': Views.rule
  };

  function currentPath() {
    var h = window.location.hash.replace(/^#/, '');
    return routes[h] ? h : '/';
  }

  function render() {
    window.__shotReady = false;
    var path = currentPath();
    var view = routes[path]();
    document.getElementById('app').innerHTML = view.html;
    Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#' + path);
    });
    view.mount();
    window.scrollTo(0, 0);
    window.__shotReady = true;
  }

  var app = document.getElementById('app');

  app.addEventListener('click', function (ev) {
    var del = ev.target.closest('[data-del-entry]');
    if (del) { Ledger.removeEntry(Number(del.getAttribute('data-del-entry'))); render(); return; }
    var delGoal = ev.target.closest('[data-del-goal]');
    if (delGoal) { Ledger.removeGoal(Number(delGoal.getAttribute('data-del-goal'))); render(); return; }
    var chip = ev.target.closest('[data-filter]');
    if (chip) { Views.setEntryFilter(chip.getAttribute('data-filter')); render(); }
  });

  app.addEventListener('change', function (ev) {
    if (ev.target.id === 'f-kind') {
      var cat = document.getElementById('f-category');
      cat.innerHTML = window.__catOptions[ev.target.value];
    }
  });

  app.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = ev.target;
    if (form.id === 'entry-form') {
      var amount = parseFloat(document.getElementById('f-amount').value);
      var label = document.getElementById('f-label').value.trim();
      if (!label || !(amount > 0)) return;
      Ledger.addEntry({
        kind: document.getElementById('f-kind').value,
        label: label,
        category: document.getElementById('f-category').value,
        amount: amount,
        date: document.getElementById('f-date').value || '2026-11-20'
      });
      render();
    } else if (form.id === 'goal-form') {
      var target = parseFloat(document.getElementById('g-target').value);
      var name = document.getElementById('g-name').value.trim();
      if (!name || !(target > 0)) return;
      Ledger.addGoal({
        name: name,
        target: target,
        saved: parseFloat(document.getElementById('g-saved').value) || 0,
        note: document.getElementById('g-note').value.trim() || 'A new goal for the household.'
      });
      render();
    } else if (form.hasAttribute('data-goal-add')) {
      var input = form.querySelector('input[type="number"]');
      var add = parseFloat(input.value);
      if (!(add > 0)) return;
      Ledger.addToGoal(Number(form.getAttribute('data-goal-add')), add);
      render();
    }
  });

  window.addEventListener('hashchange', render);
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 150);
  });

  render();
  return { render: render };
})();

// Optional self-check, run only when the page is opened with ?selftest:
// adds an entry through the real form, checks the totals moved, deletes
// it again through its real Delete button, adds money to a goal through
// its real form, and verifies the 50/30/20 page. Results land in the DOM
// so a headless browser can read them back.
if (window.location.search.indexOf('selftest') !== -1) {
  window.addEventListener('load', function () {
    setTimeout(function () {
      var out = [];
      function check(name, ok) { out.push((ok ? 'PASS' : 'FAIL') + ' ' + name); }
      var donut = document.getElementById('ch-donut');
      check('dashboard donut is drawn', !!donut && donut.toDataURL().length > 2000);
      check('dashboard shows sample income $6,970', document.body.textContent.indexOf('$6,970') !== -1);
      var before = Ledger.totals();
      window.location.hash = '#/entries';
      setTimeout(function () {
        document.getElementById('f-label').value = 'Self-test tickets';
        document.getElementById('f-amount').value = '75';
        document.getElementById('f-date').value = '2026-11-21';
        document.getElementById('entry-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
        var mid = Ledger.totals();
        check('adding an entry raises spent by $75', mid.spent === before.spent + 75 && mid.expenseCount === before.expenseCount + 1);
        check('new entry appears in the table', document.body.textContent.indexOf('Self-test tickets') !== -1);
        var btn = document.querySelector('[data-del-entry="' + Ledger.state.entries[Ledger.state.entries.length - 1].id + '"]');
        btn.click();
        var after = Ledger.totals();
        check('deleting the entry restores totals', after.spent === before.spent && after.expenseCount === before.expenseCount);
        window.location.hash = '#/goals';
        setTimeout(function () {
          var g0 = Ledger.state.goals[0];
          var savedBefore = g0.saved;
          var form = document.querySelector('[data-goal-add="' + g0.id + '"]');
          form.querySelector('input').value = '100';
          form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
          check('adding $100 to a goal raises its saved amount', Ledger.state.goals[0].saved === savedBefore + 100);
          window.location.hash = '#/rule';
          setTimeout(function () {
            check('50/30/20 page shows three buckets', document.querySelectorAll('.bucket').length === 3);
            check('needs share reads 50.9%', document.body.textContent.indexOf('50.9%') !== -1);
            var pre = document.createElement('pre');
            pre.id = 'selftest-results';
            pre.textContent = out.join('\n');
            document.body.appendChild(pre);
            document.title = 'SELFTEST DONE';
          }, 60);
        }, 60);
      }, 60);
    }, 60);
  });
}
