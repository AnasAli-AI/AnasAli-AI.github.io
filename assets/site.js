// Draws the arrows in the architecture diagrams. The boxes are plain HTML, so the pages read fine without it.
// data-edges="1>2 2>3 4~2:Reschedule" joins boxes by their order in the page:
// ">" is a normal arrow, and "~" goes back to an earlier box, with an optional one-word label.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const add = (parent, tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    parent.append(el);
    return el;
  };
  const place = (el, root) => {
    const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    const left = a.left - b.left, top = a.top - b.top;
    return { left, top, right: left + a.width, bottom: top + a.height, x: left + a.width / 2, y: top + a.height / 2 };
  };
  // Arrowheads, with the tip at 0,0
  const HEAD = { right: 'M0 0l-9-5v10z', down: 'M0 0l-5-9h10z', up: 'M0 0l-5 9h10z', left: 'M0 0l9-5v10z' };

  const diagram = root => {
    const svg = add(root, 'svg', { 'aria-hidden': 'true' });
    const boxes = [...root.querySelectorAll('.n')];
    const edges = root.dataset.edges.split(' ').map(e => e.match(/^(\d+)([>~])(\d+)(?::(.+))?$/));

    return () => {
      svg.replaceChildren();
      const across = getComputedStyle(root).getPropertyValue('--way').trim() !== 'down';
      const tip = (way, x, y, cls) => add(svg, 'path', { class: cls, d: HEAD[way], transform: `translate(${x} ${y})` });

      for (const [, from, kind, to, label] of edges) {
        const a = place(boxes[from - 1], root), b = place(boxes[to - 1], root);
        let d;
        if (kind === '~' && across) {
          const low = Math.max(a.bottom, b.bottom) + 28;
          d = `M${a.x} ${a.bottom}V${low - 9}Q${a.x} ${low} ${a.x - 9} ${low}H${b.x + 9}Q${b.x} ${low} ${b.x} ${low - 9}V${b.bottom + 8}`;
          tip('up', b.x, b.bottom + 1, 'tip back');
          if (label) add(svg, 'text', { x: (a.x + b.x) / 2, y: low + 18, 'text-anchor': 'middle' }).textContent = label;
        } else if (kind === '~') {
          const out = Math.max(a.right, b.right) + 18;
          d = `M${a.right} ${a.y}H${out - 9}Q${out} ${a.y} ${out} ${a.y - 9}V${b.y + 9}Q${out} ${b.y} ${out - 9} ${b.y}H${b.right + 8}`;
          tip('left', b.right + 1, b.y, 'tip back');
        } else if (across) {
          const end = b.left - 8, mid = b.left - 23, dy = b.y - a.y, r = Math.min(9, Math.abs(dy) / 2) * Math.sign(dy);
          d = Math.abs(dy) < 2
            ? `M${a.right} ${b.y}H${end}`
            : `M${a.right} ${a.y}H${mid - Math.abs(r)}Q${mid} ${a.y} ${mid} ${a.y + r}V${b.y - r}Q${mid} ${b.y} ${mid + Math.abs(r)} ${b.y}H${end}`;
          tip('right', b.left - 1, b.y, 'tip');
        } else {
          const end = b.top - 8, mid = b.top - 19, dx = b.x - a.x, r = Math.min(9, Math.abs(dx) / 2) * Math.sign(dx);
          d = Math.abs(dx) < 2
            ? `M${b.x} ${a.bottom}V${end}`
            : `M${a.x} ${a.bottom}V${mid - Math.abs(r)}Q${a.x} ${mid} ${a.x + r} ${mid}H${b.x - r}Q${b.x} ${mid} ${b.x} ${mid + Math.abs(r)}V${end}`;
          tip('down', b.x, b.top - 1, 'tip');
        }
        add(svg, 'path', { class: kind === '~' ? 'wire back' : 'wire', d });
      }
    };
  };

  const draws = [...document.querySelectorAll('.nodes')].map(diagram);
  const all = () => draws.forEach(draw => draw());
  let frame;
  const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(all); };
  all();
  addEventListener('resize', later);
  addEventListener('load', later);
  if (document.fonts) document.fonts.ready.then(later);
})();
