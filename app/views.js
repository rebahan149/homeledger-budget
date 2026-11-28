// HomeLedger — one render function per page. Every number is computed
// from Ledger.totals() at render time, so adding or deleting an entry
// anywhere repaints the whole book consistently.

window.Views = (function () {
  var L = window.Ledger;
  var B = window.Book;

  function esc(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function card(label, value, meta, tone) {
    return '<article class="sum-card ' + (tone || '') + '"><p class="sum-label">' + esc(label) + '</p>' +
      '<p class="sum-value">' + esc(value) + '</p><p class="sum-meta">' + esc(meta) + '</p></article>';
  }

  function goalBar(g) {
    var p = Math.min(100, L.pct(g.saved, g.target));
    return '<div class="goal-row"><div class="goal-top"><span class="goal-name">' + esc(g.name) + '</span>' +
      '<span class="goal-amt">' + L.money(g.saved) + ' of ' + L.money(g.target) + ' · ' + p.toFixed(0) + '%</span></div>' +
      '<div class="bar"><div class="bar-fill" style="width:' + p.toFixed(1) + '%"></div></div></div>';
  }

  function categorySlices(t) {
    return Object.keys(t.byCategory).map(function (name) {
      return { label: name, value: t.byCategory[name] };
    }).sort(function (a, b) { return b.value - a.value; });
  }

  // ---------------- Dashboard ----------------
  function dashboard() {
    var t = L.totals();
    var slices = categorySlices(t);
    var legend = slices.map(function (s, i) {
      return '<li><span class="dot" style="background:' + Charts.palette[i % Charts.palette.length] + '"></span>' +
        esc(s.label) + '<span class="legend-amt">' + L.money(s.value) + '</span></li>';
    }).join('');
    var recent = L.state.entries.slice(-6).reverse().map(function (e) {
      return '<tr><td>' + esc(e.date.slice(5)) + '</td><td>' + esc(e.label) + '</td><td>' + esc(e.category) + '</td>' +
        '<td class="num ' + (e.kind === 'income' ? 'in' : 'out') + '">' + (e.kind === 'income' ? '+' : '−') + L.money(e.amount) + '</td></tr>';
    }).join('');
    var goals = L.state.goals.map(goalBar).join('');
    var html = '' +
      '<section class="page-head"><p class="eyebrow">The Hartley household · sample book — every entry editable</p>' +
      '<h2>' + esc(L.state.month) + ' at a glance</h2></section>' +
      '<section class="sum-grid">' +
      card('Income', L.money(t.income), t.incomeCount + ' payments in', 'tone-in') +
      card('Spent', L.money(t.spent), t.expenseCount + ' entries out, incl. savings transfers', 'tone-out') +
      card('Saved', L.money(t.saved), 'Transfers ' + L.money(t.savedTransfers) + ' + unspent ' + L.money(Math.max(0, t.left)), 'tone-save') +
      card('Left to allocate', L.money(t.left), 'Savings rate ' + t.savingsRate.toFixed(1) + '% of income', '') +
      '</section>' +
      '<div class="cols">' +
      '<section class="card"><h3>Where the money went</h3><div class="donut-row">' +
      '<canvas id="ch-donut" class="chart donut"></canvas><ul class="legend">' + legend + '</ul></div></section>' +
      '<section class="card"><h3>Spending by category</h3><canvas id="ch-cats" class="chart"></canvas>' +
      '<p class="src">Savings &amp; investing transfers count as spending here — they leave the current account on the 5th.</p></section>' +
      '</div>' +
      '<div class="cols">' +
      '<section class="card"><h3>Savings goals</h3>' + goals +
      '<p class="more"><a href="#/goals">Add money or a new goal →</a></p></section>' +
      '<section class="card"><h3>Latest entries</h3><table class="mini-table">' + recent + '</table>' +
      '<p class="more"><a href="#/entries">See all entries, add or remove →</a></p></section>' +
      '</div>';
    return { html: html, mount: function () {
      Charts.donut(document.getElementById('ch-donut'), slices, 'spent in ' + L.state.month.split(' ')[0], L.money(t.spent));
      Charts.hbars(document.getElementById('ch-cats'),
        slices.map(function (s) { return s.label; }),
        slices.map(function (s) { return s.value; }), L.money);
    } };
  }

  // ---------------- Entries ----------------
  var entryFilter = 'all';

  function entries() {
    var t = L.totals();
    var list = L.state.entries.filter(function (e) {
      return entryFilter === 'all' || e.kind === entryFilter;
    }).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var rows = list.map(function (e) {
      return '<tr><td>' + esc(e.date) + '</td><td>' + esc(e.label) + '</td><td>' + esc(e.category) + '</td>' +
        '<td><span class="tag ' + e.kind + '">' + e.kind + '</span></td>' +
        '<td class="num ' + (e.kind === 'income' ? 'in' : 'out') + '">' + (e.kind === 'income' ? '+' : '−') + L.money(e.amount) + '</td>' +
        '<td><button type="button" class="del" data-del-entry="' + e.id + '" aria-label="Delete ' + esc(e.label) + '">Delete</button></td></tr>';
    }).join('');
    if (!list.length) rows = '<tr><td colspan="6" class="empty">No entries here — add the first one with the form above.</td></tr>';
    var incOptions = B.categories.income.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
    var expOptions = B.categories.expense.map(function (c) { return '<option>' + esc(c.name) + '</option>'; }).join('');
    // main.js swaps this select's options between these two lists when
    // the Kind select changes; it starts on the expense list.
    window.__catOptions = { income: incOptions, expense: expOptions };
    var html = '' +
      '<section class="page-head"><h2>Entries</h2><p class="lede">Everything in and out for ' + esc(L.state.month) + '. ' +
      'Add an entry and every page — dashboard, goals progress, the 50/30/20 split — updates at once.</p></section>' +
      '<section class="card"><h3>Add an entry</h3>' +
      '<form id="entry-form" class="entry-form">' +
      '<label>Kind <select id="f-kind"><option value="expense">Expense</option><option value="income">Income</option></select></label>' +
      '<label>What <input id="f-label" required maxlength="48" placeholder="e.g. Groceries — market"></label>' +
      '<label>Category <select id="f-category">' + expOptions + '</select></label>' +
      '<label>Amount $ <input id="f-amount" required type="number" min="0.01" step="0.01" placeholder="0.00"></label>' +
      '<label>Date <input id="f-date" required type="date" value="2026-11-20"></label>' +
      '<button type="submit" class="primary">Add entry</button></form></section>' +
      '<div class="tools"><div class="chips">' +
      '<button type="button" class="chip' + (entryFilter === 'all' ? ' on' : '') + '" data-filter="all">All</button>' +
      '<button type="button" class="chip' + (entryFilter === 'income' ? ' on' : '') + '" data-filter="income">Income</button>' +
      '<button type="button" class="chip' + (entryFilter === 'expense' ? ' on' : '') + '" data-filter="expense">Expenses</button>' +
      '</div><p class="count">' + list.length + ' shown · income ' + L.money(t.income) + ' · spent ' + L.money(t.spent) + ' · left ' + L.money(t.left) + '</p></div>' +
      '<div class="table-wrap"><table class="entry-table"><thead><tr><th>Date</th><th>What</th><th>Category</th><th>Kind</th><th>Amount</th><th></th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div>';
    return { html: html, mount: function () {} };
  }

  // ---------------- Goals ----------------
  function goals() {
    var cards = L.state.goals.map(function (g) {
      var p = Math.min(100, L.pct(g.saved, g.target));
      var remaining = Math.max(0, g.target - g.saved);
      return '<section class="card goal-card"><div class="goal-top"><h3>' + esc(g.name) + '</h3>' +
        '<button type="button" class="del" data-del-goal="' + g.id + '">Remove goal</button></div>' +
        '<div class="bar big"><div class="bar-fill" style="width:' + p.toFixed(1) + '%"></div></div>' +
        '<p class="goal-nums"><strong>' + L.money(g.saved) + '</strong> saved of ' + L.money(g.target) + ' · ' + p.toFixed(0) + '% · ' + L.money(remaining) + ' to go</p>' +
        '<p class="goal-note">' + esc(g.note) + '</p>' +
        '<form class="goal-add" data-goal-add="' + g.id + '"><label>Add $ <input type="number" min="0.01" step="0.01" required placeholder="50"></label>' +
        '<button type="submit" class="primary small">Add money</button></form></section>';
    }).join('');
    var html = '' +
      '<section class="page-head"><h2>Savings goals</h2><p class="lede">What the household is putting money aside for. ' +
      'Add money as it lands in the savings account; the dashboard progress follows.</p></section>' +
      '<div class="goal-grid">' + cards + '</div>' +
      '<section class="card"><h3>Start a new goal</h3>' +
      '<form id="goal-form" class="entry-form">' +
      '<label>Goal <input id="g-name" required maxlength="48" placeholder="e.g. New car deposit"></label>' +
      '<label>Target $ <input id="g-target" required type="number" min="1" step="0.01" placeholder="5000"></label>' +
      '<label>Already saved $ <input id="g-saved" type="number" min="0" step="0.01" value="0"></label>' +
      '<label>Note <input id="g-note" maxlength="90" placeholder="Why, and where the money sits"></label>' +
      '<button type="submit" class="primary">Add goal</button></form></section>';
    return { html: html, mount: function () {} };
  }

  // ---------------- 50/30/20 ----------------
  function bucketRow(name, amount, target, income, blurb) {
    var share = L.pct(amount, income);
    var over = share - target;
    var verdict = Math.abs(over) <= 1 ? 'on target' : (over > 0 ? over.toFixed(1) + ' points over' : Math.abs(over).toFixed(1) + ' points under');
    return '<div class="bucket"><div class="bucket-top"><h3>' + name + ' — ' + share.toFixed(1) + '%</h3>' +
      '<span class="verdict">' + verdict + ' · guideline ' + target + '% (' + L.money(income * target / 100) + ')</span></div>' +
      '<div class="bar big rule"><div class="bar-fill" style="width:' + Math.min(100, share).toFixed(1) + '%"></div>' +
      '<span class="target-mark" style="left:' + target + '%"></span></div>' +
      '<p>' + blurb + '</p></div>';
  }

  function bucketDetail(bucket, t) {
    var rows = B.categories.expense.filter(function (c) { return c.bucket === bucket; }).map(function (c) {
      var v = t.byCategory[c.name] || 0;
      return '<tr><td>' + esc(c.name) + '</td><td class="num">' + L.money(v) + '</td></tr>';
    }).join('');
    return '<table class="mini-table">' + rows + '</table>';
  }

  function rule() {
    var t = L.totals();
    var needsOver = L.pct(t.needs, t.income) - 50;
    var advice;
    if (needsOver > 1) {
      advice = 'Needs are the lever this month: they run ' + L.money(t.needs - t.income * 0.5) +
        ' over the 50% guideline, and rent (' + L.money(t.byCategory['Housing'] || 0) + ') is more than half of them. ' +
        'Nothing else needs to change — wants are far under their 30% allowance, so the household can afford its savings rate.';
    } else if (L.pct(t.wants, t.income) > 30) {
      advice = 'Wants are over their 30% allowance by ' + L.money(t.wants - t.income * 0.3) +
        ' — the clearest place to trim is the largest want category in the table below.';
    } else if (t.savingsRate < 20) {
      advice = 'Savings are under the 20% guideline by ' + L.money(t.income * 0.2 - t.saved) +
        '. Moving even part of the unspent balance into a savings transfer at the start of the month closes most of the gap.';
    } else {
      advice = 'All three buckets sit inside their guidelines this month — needs near the line, wants well under, savings above 20%. Keep the transfers on the 5th and the split holds itself.';
    }
    var html = '' +
      '<section class="page-head"><h2>The 50/30/20 view</h2><p class="lede">A classic rule of thumb: of take-home income, ' +
      'about 50% for needs, 30% for wants, 20% for savings. Here is ' + esc(L.state.month) + ' measured against it — ' +
      'unspent money counts as savings, because it was earned and not spent.</p></section>' +
      '<section class="card">' +
      bucketRow('Needs', t.needs, 50, t.income, 'Rent, groceries, utilities, transport, insurance, childcare, health and debt minimums.') +
      bucketRow('Wants', t.wants, 30, t.income, 'Dining out, entertainment, shopping, personal treats and travel.') +
      bucketRow('Savings', t.saved, 20, t.income, 'Savings and investing transfers of ' + L.money(t.savedTransfers) + ' plus ' + L.money(Math.max(0, t.left)) + ' earned and not spent.') +
      '<p class="advice"><strong>Reading:</strong> ' + esc(advice) + '</p></section>' +
      '<div class="cols"><section class="card"><h3>Needs in detail</h3>' + bucketDetail('needs', t) + '</section>' +
      '<section class="card"><h3>Wants &amp; savings in detail</h3>' + bucketDetail('wants', t) + bucketDetail('savings', t) + '</section></div>';
    return { html: html, mount: function () {} };
  }

  return {
    dashboard: dashboard, entries: entries, goals: goals, rule: rule,
    setEntryFilter: function (f) { entryFilter = f; }
  };
})();
