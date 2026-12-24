// Picture work without image packages: a blank tab of the same browser draws, compares and measures.
import { Page } from "./browser.mjs";

const url = (buffer, type = "image/png") => `data:${type};base64,${buffer.toString("base64")}`;

export async function lab(browser) {
  const page = new Page(browser);
  await page.start({ size: { width: 800, height: 600, scale: 1 }, hand: false });
  await page.run(() => {
    window.load = async (src) => createImageBitmap(await (await fetch(src)).blob());
    window.pixels = async (src, w, h) => {
      const i = await load(src);
      const c = new OffscreenCanvas(w ?? i.width, h ?? i.height);
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(i, 0, 0, c.width, c.height);
      return g.getImageData(0, 0, c.width, c.height);
    };
    window.out = async (c, type, q) => {
      const b = new Uint8Array(await (await c.convertToBlob({ type, quality: q })).arrayBuffer());
      let s = "";
      for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
      return btoa(s);
    };
  });
  const bench = {
    // Puts pictures in one sheet. items: [{ picture: Buffer, label }]
    async sheet(items, { columns = items.length, width = 300, title = "", gap = 14, background = "#e9e9e6", ink = "#1b1b1b" } = {}) {
      await page.run((n) => {
        window.stack = new Array(n);
      }, items.length);
      for (let i = 0; i < items.length; i++)
        await page.run(
          async (k, src) => {
            stack[k] = await load(src);
          },
          i,
          url(items[i].picture, items[i].type),
        );
      const data = await page.run(
        async (labels, columns, width, title, gap, background, ink) => {
          const h = Math.max(...stack.map((i) => Math.round((i.height / i.width) * width))),
            top = title ? 44 : 0,
            line = 26;
          const rows = Math.ceil(stack.length / columns);
          const c = new OffscreenCanvas(columns * (width + gap) + gap, top + rows * (h + line + gap) + gap),
            g = c.getContext("2d");
          g.fillStyle = background;
          g.fillRect(0, 0, c.width, c.height);
          g.fillStyle = ink;
          g.imageSmoothingQuality = "high";
          if (title) {
            g.font = "600 20px system-ui";
            g.fillText(title, gap, 32);
          }
          g.font = "14px system-ui";
          stack.forEach((i, k) => {
            const x = gap + (k % columns) * (width + gap),
              y = top + gap + Math.floor(k / columns) * (h + line + gap);
            g.fillText(labels[k] ?? "", x, y + 14, width);
            g.drawImage(i, x, y + line - 4, width, Math.round((i.height / i.width) * width));
          });
          return out(c, "image/jpeg", 0.88);
        },
        items.map((i) => i.label),
        columns,
        width,
        title,
        gap,
        background,
        ink,
      );
      return Buffer.from(data, "base64");
    },

    // How different two pictures are: mean difference (0 to 255), share of changed pixels and the box around the change.
    async difference(a, b, { threshold = 12 } = {}) {
      return page.run(
        async (a, b, threshold) => {
          const A = await pixels(a),
            B = await pixels(b, A.width, A.height);
          let sum = 0,
            n = 0,
            x0 = 1e9,
            y0 = 1e9,
            x1 = -1,
            y1 = -1;
          for (let i = 0; i < A.data.length; i += 4) {
            const d =
              (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2])) / 3;
            sum += d;
            if (d > threshold) {
              n++;
              const x = (i / 4) % A.width,
                y = Math.floor(i / 4 / A.width);
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
          const all = A.data.length / 4;
          return {
            mean: +(sum / all).toFixed(3),
            changed: +(n / all).toFixed(5),
            box: x1 < 0 ? null : [x0, y0, x1, y1],
            size: [A.width, A.height],
          };
        },
        url(a),
        url(b),
        threshold,
      );
    },

    // Contrast of each text box against the pixels really behind it. bare: the same picture with the text made invisible.
    async contrast(bare, boxes, scale) {
      return page.run(
        async (src, boxes, scale) => {
          const P = await pixels(src);
          const lum = (r, g, b) => {
            const f = (v) => {
              v /= 255;
              return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            };
            return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
          };
          return boxes.map((b) => {
            const [r, g, bl, a] = b.color;
            const v = [];
            const x0 = Math.max(0, Math.floor(b.x * scale)),
              x1 = Math.min(P.width - 1, Math.ceil((b.x + b.w) * scale)),
              y0 = Math.max(0, Math.floor(b.y * scale)),
              y1 = Math.min(P.height - 1, Math.ceil((b.y + b.h) * scale));
            const dx = Math.max(1, Math.floor((x1 - x0) / 60)),
              dy = Math.max(1, Math.floor((y1 - y0) / 14));
            for (let y = y0; y <= y1; y += dy)
              for (let x = x0; x <= x1; x += dx) {
                const i = (y * P.width + x) * 4,
                  R = P.data[i],
                  G = P.data[i + 1],
                  B = P.data[i + 2];
                const t = lum(r * a + R * (1 - a), g * a + G * (1 - a), bl * a + B * (1 - a)),
                  u = lum(R, G, B);
                v.push((Math.max(t, u) + 0.05) / (Math.min(t, u) + 0.05));
              }
            v.sort((p, q) => p - q);
            // The weakest tenth of the area decides: a word that is half lost is lost.
            return v.length ? +v[Math.floor(v.length * 0.1)].toFixed(2) : null;
          });
        },
        url(bare),
        boxes,
        scale,
      );
    },

    // Spread of brightness: near zero means a blank picture.
    async spread(a) {
      return page.run(async (src) => {
        const P = await pixels(src, 64, 64);
        const v = [];
        for (let i = 0; i < P.data.length; i += 4) v.push((P.data[i] + P.data[i + 1] + P.data[i + 2]) / 3);
        const m = v.reduce((s, x) => s + x, 0) / v.length;
        return +Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / v.length).toFixed(2);
      }, url(a));
    },
  };
  // One job at a time: jobs share the memory of the tab.
  let last = Promise.resolve();
  const queued = Object.fromEntries(
    Object.entries(bench).map(([k, f]) => [k, (...a) => (last = last.catch(() => {}).then(() => f(...a)))]),
  );
  return { ...queued, close: () => page.close() };
}
