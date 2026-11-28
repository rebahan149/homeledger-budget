// HomeLedger — the sample household and the category book.
// The figures below are a worked example, not anyone's real finances:
// the Hartley household in November 2026, two salaries and a little
// freelance work. Every number on the site starts from these entries,
// and every one of them can be edited or deleted — the planner then
// recomputes everything from whatever entries remain.

window.Book = (function () {
  // Each expense category belongs to one 50/30/20 bucket.
  var categories = {
    income: ['Salary', 'Freelance & side work', 'Benefits', 'Other income'],
    expense: [
      { name: 'Housing', bucket: 'needs' },
      { name: 'Groceries', bucket: 'needs' },
      { name: 'Utilities', bucket: 'needs' },
      { name: 'Transport', bucket: 'needs' },
      { name: 'Insurance', bucket: 'needs' },
      { name: 'Childcare', bucket: 'needs' },
      { name: 'Health', bucket: 'needs' },
      { name: 'Debt payments', bucket: 'needs' },
      { name: 'Dining out', bucket: 'wants' },
      { name: 'Entertainment', bucket: 'wants' },
      { name: 'Shopping', bucket: 'wants' },
      { name: 'Personal care', bucket: 'wants' },
      { name: 'Travel', bucket: 'wants' },
      { name: 'Savings & investing', bucket: 'savings' }
    ]
  };

  function bucketOf(category) {
    for (var i = 0; i < categories.expense.length; i++) {
      if (categories.expense[i].name === category) return categories.expense[i].bucket;
    }
    return 'wants';
  }

  var sampleEntries = [
    { kind: 'income', label: 'Salary — Maya', category: 'Salary', amount: 3900, date: '2026-11-01' },
    { kind: 'income', label: 'Salary — Daniel', category: 'Salary', amount: 2650, date: '2026-11-01' },
    { kind: 'income', label: 'Freelance design work', category: 'Freelance & side work', amount: 420, date: '2026-11-14' },
    { kind: 'expense', label: 'Rent', category: 'Housing', amount: 1650, date: '2026-11-02' },
    { kind: 'expense', label: 'Groceries — weekly shops', category: 'Groceries', amount: 640, date: '2026-11-09' },
    { kind: 'expense', label: 'Electricity & water', category: 'Utilities', amount: 152, date: '2026-11-06' },
    { kind: 'expense', label: 'Internet & phones', category: 'Utilities', amount: 96, date: '2026-11-06' },
    { kind: 'expense', label: 'Fuel & parking', category: 'Transport', amount: 186, date: '2026-11-11' },
    { kind: 'expense', label: 'Car insurance', category: 'Insurance', amount: 132, date: '2026-11-04' },
    { kind: 'expense', label: 'Health insurance', category: 'Insurance', amount: 214, date: '2026-11-04' },
    { kind: 'expense', label: 'Childcare', category: 'Childcare', amount: 480, date: '2026-11-03' },
    { kind: 'expense', label: 'Dining out', category: 'Dining out', amount: 248, date: '2026-11-15' },
    { kind: 'expense', label: 'Streaming services', category: 'Entertainment', amount: 29, date: '2026-11-08' },
    { kind: 'expense', label: 'Gym memberships', category: 'Entertainment', amount: 54, date: '2026-11-08' },
    { kind: 'expense', label: 'Clothes & household shopping', category: 'Shopping', amount: 196, date: '2026-11-16' },
    { kind: 'expense', label: 'Coffee shops', category: 'Personal care', amount: 68, date: '2026-11-17' },
    { kind: 'expense', label: 'Hobbies & games', category: 'Entertainment', amount: 85, date: '2026-11-18' },
    { kind: 'expense', label: 'Transfer to emergency fund', category: 'Savings & investing', amount: 600, date: '2026-11-05' },
    { kind: 'expense', label: 'Transfer to vacation fund', category: 'Savings & investing', amount: 300, date: '2026-11-05' },
    { kind: 'expense', label: 'Index fund investment', category: 'Savings & investing', amount: 450, date: '2026-11-05' }
  ];

  var sampleGoals = [
    { name: 'Emergency fund', target: 10000, saved: 6200, note: 'Six months of essentials, kept in a separate savings account.' },
    { name: 'Family vacation — June 2027', target: 3000, saved: 1850, note: 'Flights and a week\u2019s rental; fed by the monthly vacation transfer.' },
    { name: 'New laptop', target: 1200, saved: 640, note: 'For Maya\u2019s freelance work; the old one is on its third battery.' }
  ];

  return { categories: categories, bucketOf: bucketOf, sampleEntries: sampleEntries, sampleGoals: sampleGoals };
})();
