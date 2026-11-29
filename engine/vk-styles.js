/* vk-styles.js — Style profile loader, background decorator, and adaptive caption renderer. */
(function (G) {
  'use strict';
  const { W, H, rgba, hash, ss } = G.VK;

  async function load() {
    const res = await fetch('/engine/styles.json');
    if (!res.ok) throw new Error(`Failed to load styles.json: HTTP ${res.status}`);
    const data = await res.json();
    return data.styles || [];
  }

  function nativeGlow(x, cx, cy, r, color, a) {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, rgba(color, a));
    g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g;
    x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  function apply(fr, profile, t) {
    if (!profile) return;
    const p = profile.palette;
    if (profile.id === 'night') {
      fr.look.bg = 'night';
      fr.look.bloom = profile.look.bloom;
      fr.look.grain = profile.look.grain;
      return;
    }
    if (profile.id === 'gilt') {
      fr.look.bg = 'gilt';
      fr.look.bloom = profile.look.bloom;
      fr.look.grain = profile.look.grain;
      return;
    }
    fr.look.bg = 'flat';
    fr.look.bgo = { color: p.bg };
    fr.look.bloom = profile.look.bloom;
    fr.look.grain = profile.look.grain;
    const prev = fr.look.under;
    fr.look.under = (x, time) => {
      if (prev) prev(x, time);
      x.save();
      if (profile.id === 'hud') {
        x.strokeStyle = rgba(p.accent, 0.07);
        x.lineWidth = 1;
        x.beginPath();
        for (let px = 80; px < W; px += 80) { x.moveTo(px, 0); x.lineTo(px, H); }
        for (let py = 60; py < H; py += 60) { x.moveTo(0, py); x.lineTo(W, py); }
        x.stroke();
      } else if (profile.id === 'aurora-glass') {
        nativeGlow(x, 480 + Math.sin(t * 0.24) * 180, 340, 700, p.accent, 0.32);
        nativeGlow(x, 1440 + Math.cos(t * 0.18) * 140, 570, 640, p.secondary, 0.26);
      } else if (profile.id === 'bauhaus') {
        x.fillStyle = rgba(p.muted, 0.08);
        for (let i = 0; i < 120; i++) x.fillRect(Math.floor(hash(i + 9) * W), Math.floor(hash(i + 80) * H), 2, 2);
      }
      x.restore();
    };
  }

  function caption(fr, t, list, profile) {
    if (!profile || profile.id === 'night' || profile.id === 'gilt' || profile.id === 'flat') {
      G.VKit.subs(fr, t, list, profile ? profile.id : 'night');
      return;
    }
    const active = list.filter(s => t >= s.a && t <= s.b);
    if (!active.length) return;
    const prev = fr.look.post;
    fr.look.post = (ctx, time) => {
      if (prev) prev(ctx, time);
      const saved = fr.x;
      fr.x = ctx;
      try {
        for (const s of active) {
          const marked = G.VKit.parseMark(s.zh), text = marked.map(c => c.ch).join('');
          const a = Math.min(ss(t, s.a, s.a + 0.18), 1 - ss(t, s.b - 0.16, s.b));
          const font = s.font || 'sansr';
          let size = s.size || (s.big ? 52 : 42), track = size * 0.04;
          let width = fr.measure(text, { font, size, track });
          if (width > 1640) { size *= 1640 / width; track = size * 0.04; width = fr.measure(text, { font, size, track }); }
          const y = s.y == null ? 940 : s.y;
          fr.rect(W / 2 - width / 2 - 36, y - 42, width + 72, s.en ? 114 : 84, { r: 16, fill: '#0F172A', a: 0.9 * a });
          const base = s.tone === 'gold' ? '#FFE09A' : '#F8FAFC';
          fr.chars(text, W / 2, y, { font, size, track, color: base, a }, i => ({
            color: marked[i].tone === 'gold' ? '#FFE09A' : marked[i].tone === 'red' ? '#FB7185' : base,
          }));
          if (s.en) fr.text(s.en, W / 2, y + 42, { font: 'lora', size: 25, color: '#CBD5E1', a });
        }
      } finally {
        fr.x = saved;
      }
    };
  }

  G.VStyles = { load, apply, caption };
})(window);
