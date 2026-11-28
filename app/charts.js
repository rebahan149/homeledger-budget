// HomeLedger — canvas charts drawn by hand: a spending donut and a
// horizontal category bar chart. Both scale to the device pixel ratio.

window.Charts = (function () {
  var PALETTE = ['#2e7d4f', '#c98a1b', '#33628f', '#b0483a', '#6b4f9e', '#0e7c7b', '#8a5a19', '#5b7f3c', '#a03d63', '#4a4a4a', '#7a9e2f', '#2f6f6a', '#94590f', '#596275'];
  var INK = '#26312a';

  function setup(canvas, height) {
    var dpr = window.devicePixelRatio || 1;
    var width = canvas.clientWidth || canvas.parentNode.clientWidth || 320;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.height = height + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = '11.5px system-ui, sans-serif';
    return { ctx: ctx, w: width, h: height };
  }

  // slices: [{label, value}] — draws a donut with a hole for the total.
  function donut(canvas, slices, centerLabel, centerValue) {
    var s = setup(canvas, 240);
    var ctx = s.ctx;
    var total = slices.reduce(function (a, b) { return a + b.value; }, 0);
    if (total <= 0) {
      ctx.fillStyle = '#98a29a'; ctx.textAlign = 'center';
      ctx.fillText('Nothing to show yet', s.w / 2, s.h / 2);
      return;
    }
    var cx = s.w / 2, cy = s.h / 2, r = Math.min(s.w, s.h) / 2 - 8, inner = r * 0.58;
    var angle = -Math.PI / 2;
    slices.forEach(function (slice, i) {
      var sweep = slice.value / total * Math.PI * 2;
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.beginPath();
      ctx.arc(cx, cy, r, angle, angle + sweep);
      ctx.arc(cx, cy, inner, angle + sweep, angle, true);
      ctx.closePath(); ctx.fill();
      angle += sweep;
    });
    ctx.fillStyle = INK; ctx.textAlign = 'center';
    ctx.font = '700 19px Georgia, serif';
    ctx.fillText(centerValue, cx, cy + 2);
    ctx.font = '11.5px system-ui, sans-serif';
    ctx.fillStyle = '#68736a';
    ctx.fillText(centerLabel, cx, cy + 20);
  }

  // Horizontal bars for the category ranking.
  function hbars(canvas, labels, values, moneyFn) {
    var rowH = 24;
    var s = setup(canvas, values.length * rowH + 10);
    var ctx = s.ctx;
    var padL = 118, padR = 64, padT = 4;
    var max = Math.max.apply(null, values.concat([1])) * 1.04;
    var plotW = s.w - padL - padR;
    values.forEach(function (v, i) {
      var cy = padT + i * rowH;
      ctx.fillStyle = INK; ctx.textAlign = 'right';
      ctx.fillText(labels[i], padL - 8, cy + 15);
      ctx.fillStyle = PALETTE[i % PALETTE.length];
      ctx.fillRect(padL, cy + 4, Math.max(2, plotW * v / max), 13);
      ctx.fillStyle = INK; ctx.textAlign = 'left';
      ctx.fillText(moneyFn(v), padL + plotW * v / max + 6, cy + 15);
    });
  }

  return { donut: donut, hbars: hbars, palette: PALETTE };
})();
