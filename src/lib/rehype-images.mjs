// 글 속 사진: 화면에 들어올 때 받고(loading=lazy), 가로·세로를 미리 적어 둬서
// 사진이 늦게 와도 글이 밀리지 않게 한다. public/ 아래 파일만 크기를 읽는다.
import { existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const sizes = new Map();

async function sizeOf(src) {
  if (!src.startsWith("/") || src.startsWith("//")) return null;
  const file = join("public", decodeURIComponent(src.split(/[?#]/)[0]));
  if (!sizes.has(file)) {
    sizes.set(file, existsSync(file)
      ? sharp(file).metadata().then((m) => {
          if (!m.width || !m.height) return null;
          const swap = (m.orientation ?? 1) >= 5; // EXIF 로 90° 돌아간 사진
          return swap ? { width: m.height, height: m.width } : { width: m.width, height: m.height };
        }).catch(() => null)
      : Promise.resolve(null));
  }
  return sizes.get(file);
}

export default function rehypeImages() {
  return async (tree) => {
    const imgs = [];
    const walk = (node) => {
      if (node.type === "element" && node.tagName === "img") imgs.push(node);
      for (const c of node.children ?? []) walk(c);
    };
    walk(tree);
    await Promise.all(imgs.map(async (img) => {
      const p = (img.properties ??= {});
      p.loading ??= "lazy";
      p.decoding ??= "async";
      if (p.width || p.height || typeof p.src !== "string") return;
      const s = await sizeOf(p.src);
      if (s) Object.assign(p, s);
    }));
  };
}
