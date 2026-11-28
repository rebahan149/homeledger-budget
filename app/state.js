// HomeLedger — the planner's state and its arithmetic.
// State lives in this module only: the entries and goals arrays, seeded
// from the sample household in data.js. Nothing is sent anywhere and
// nothing is stored between visits — reload the page and the sample
// household is back, exactly as a static site should behave.

window.Ledger = (function () {
  var nextId = 1;

  function clone(list) {
    return list.map(function (item) {
      var copy = {};
      for (var k in item) copy[k] = item[k];
      copy.id = nextId++;
      return copy;
    });
  }

  var state = {
    month: 'November 2026',
    entries: clone(window.Book.sampleEntries),
    goals: clone(window.Book.sampleGoals)
  };

  function addEntry(entry) {
    entry.id = nextId++;
    state.entries.push(entry);
    return entry;
  }

  function removeEntry(id) {
    state.entries = state.entries.filter(function (e) { return e.id !== id; });
  }

  function addGoal(goal) {
    goal.id = nextId++;
    state.goals.push(goal);
    return goal;
  }

  function removeGoal(id) {
    state.goals = state.goals.filter(function (g) { return g.id !== id; });
  }

  function addToGoal(id, amount) {
    state.goals.forEach(function (g) {
      if (g.id === id) g.saved = Math.max(0, g.saved + amount);
    });
  }

  // All the month's totals, computed fresh from the entries every time —
  // the views never keep their own copy of a number.
  function totals() {
    var t = {
      income: 0, spent: 0, needs: 0, wants: 0, savedTransfers: 0,
      byCategory: {}, incomeCount: 0, expenseCount: 0
    };
    state.entries.forEach(function (e) {
      if (e.kind === 'income') {
        t.income += e.amount; t.incomeCount++;
      } else {
        t.spent += e.amount; t.expenseCount++;
        t.byCategory[e.category] = (t.byCategory[e.category] || 0) + e.amount;
        var bucket = window.Book.bucketOf(e.category);
        if (bucket === 'needs') t.needs += e.amount;
        else if (bucket === 'wants') t.wants += e.amount;
        else t.savedTransfers += e.amount;
      }
    });
    t.left = t.income - t.spent;
    // For the 50/30/20 view, money still unallocated at month's end is
    // savings too — it was earned and not spent.
    t.saved = t.savedTransfers + Math.max(0, t.left);
    t.savingsRate = t.income > 0 ? t.saved / t.income * 100 : 0;
    return t;
  }

  function money(n) {
    var rounded = Math.round(n * 100) / 100;
    var parts = String(rounded).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (parts[1] != null) parts[1] = (parts[1] + '0').slice(0, 2);
    return '$' + parts.join('.');
  }

  function pct(part, whole) {
    return whole > 0 ? (part / whole * 100) : 0;
  }

  return {
    state: state, addEntry: addEntry, removeEntry: removeEntry,
    addGoal: addGoal, removeGoal: removeGoal, addToGoal: addToGoal,
    totals: totals, money: money, pct: pct
  };
})();
