// /fs.json (트리) 과 /fs-text.json (본문) 을 한 번씩만 받아 둔다.
export interface FsNode {
  p: string; // "~/posts/2026/2026-03-24-nn1.md"
  t: "d" | "f";
  u: string; // 열 때 쓰는 주소
  k?: string; // 파일 종류
  ti?: string; // 글 제목
  s?: number; // 크기
  d?: string; // 날짜
  lb?: string; // 폴더의 보이는 이름 (분야·태그)
  tg?: string[]; // 태그 (실제 파일에만)
  lk?: string; // 바로가기면 실제 파일 경로
  o?: number; // 시리즈 순서
}

export interface Fs {
  get(path: string): FsNode | undefined;
  children(dir: string): FsNode[];
  all: FsNode[];
}

let fsPromise: Promise<Fs> | undefined;
let textPromise: Promise<Record<string, string>> | undefined;

export function loadFs(): Promise<Fs> {
  fsPromise ??= fetch("/fs.json")
    .then((r) => r.json() as Promise<FsNode[]>)
    .then((all) => {
      const byPath = new Map(all.map((n) => [n.p, n]));
      const kids = new Map<string, FsNode[]>();
      for (const n of all) {
        const i = n.p.lastIndexOf("/");
        if (i < 0) continue;
        const parent = n.p.slice(0, i);
        (kids.get(parent) ?? kids.set(parent, []).get(parent)!).push(n);
      }
      return { all, get: (p) => byPath.get(p), children: (d) => kids.get(d) ?? [] };
    });
  fsPromise.catch(() => (fsPromise = undefined));
  return fsPromise;
}

export function loadText(): Promise<Record<string, string>> {
  textPromise ??= fetch("/fs-text.json").then((r) => r.json());
  textPromise.catch(() => (textPromise = undefined));
  return textPromise;
}
