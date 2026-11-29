// 터미널: 사이트 파일 시스템(~)을 리눅스 명령어로 돌아다니고 글을 찾는다. 읽기 전용.
// 지원: ls cd pwd cat head tail grep find tree wc sort uniq open echo clear history
//       man help whoami date uname hostname fastfetch(neofetch) exit, 파이프 |, ;, 와일드카드 * ?
import { openPath } from "../bus";
import { triggerBlackHole } from "../wallpaper";
import type { BlackHoleOptions } from "../black-hole";
import { loadFs, loadText, type Fs, type FsNode } from "../fsdata";
import { esc, h, humanSize, baseName } from "../ui";
import { visits } from "../stats";

interface Out { text: string; html?: string }
type Result = { out: Out[]; err: string[] };
interface Ctx { args: string[]; stdin: Out[] | null; piped: boolean }
type Cmd = (ctx: Ctx) => Promise<Result> | Result;

const HOST = "desktop";
const USER = "ahrism";
const HISTORY_KEY = "ahrism:term:history";
const OBSERVATION_PATH = "~/twinkle/observation.log";
const BLACK_HOLE_MANUAL: [string, string, string[]] = [
  "blackhole [--time 초] [--binary] [--reverse] | blackhole --stop",
  "바탕화면에 블랙홀을 생성합니다 (기본 연출 약 25초)",
  [
    "--time 초     생성과 복귀 사이의 유지 시간 (1~120초)",
    "--binary      두 블랙홀의 공전과 합체",
    "--reverse     연출을 역재생",
    "--stop        재생을 종료하고 배경으로 복귀",
  ],
];
const READ_ONLY = ["rm", "mv", "cp", "touch", "mkdir", "rmdir", "chmod", "chown", "ln", "vim", "vi", "nano", "emacs", "apt", "pip", "npm", "git"];

const ok = (out: Out[] = []): Result => ({ out, err: [] });
const fail = (...err: string[]): Result => ({ out: [], err });
const line = (text: string, html?: string): Out => ({ text, html });

// ── 명령 설명 (help / man / --help) ──
const MANUAL: Record<string, [string, string, string[]]> = {
  ls: ["ls [-latrR1h] [경로...]", "폴더 내용 보기", ["-l  자세히 (크기·날짜·제목)", "-a  . 과 .. 도 보기", "-t  날짜 최신순", "-r  순서 뒤집기", "-R  하위 폴더까지", "-1  한 줄에 하나씩", "-h  크기를 K/M 으로"]],
  cd: ["cd [경로]", "폴더 이동", ["~  홈", "..  상위 폴더", "-  직전 폴더"]],
  pwd: ["pwd", "지금 폴더 경로", []],
  cat: ["cat [-n] 파일...", "파일 내용 출력", ["-n  줄 번호"]],
  head: ["head [-n N] [파일...]", "앞부분 N줄 (기본 10)", ["-n N, -N  줄 수"]],
  tail: ["tail [-n N] [파일...]", "끝부분 N줄 (기본 10)", ["-n N, -N  줄 수"]],
  grep: ["grep [옵션] 패턴 [파일/폴더...]", "글 내용에서 찾기 (정규식)", ["-i  대소문자 무시", "-r  폴더 안까지 (경로가 없으면 지금 폴더)", "-n  줄 번호", "-l  파일 이름만", "-c  개수만", "-w  단어 단위", "-v  안 맞는 줄", "-F  정규식 아닌 문자 그대로", "-A N / -B N / -C N  앞뒤 N줄 같이"]],
  find: ["find [경로] [-name 패턴] [-iname 패턴] [-type f|d] [-maxdepth N]", "이름으로 파일 찾기", ["-name  와일드카드 (예: '*.md')", "-iname  대소문자 무시", "-type  f 파일 / d 폴더 / l 바로가기", "-maxdepth  깊이 제한"]],
  tags: ["tags [-a] [파일...]", "태그 목록과 글 수 (파일을 주면 그 파일의 태그)", ["-a  이름순 (기본: 글 많은 순)"]],
  tree: ["tree [-L N] [-d] [경로]", "폴더 구조를 나무 모양으로", ["-L N  깊이 제한", "-d  폴더만"]],
  wc: ["wc [-lwc] [파일...]", "줄·단어·바이트 수", ["-l  줄", "-w  단어", "-c  바이트"]],
  sort: ["sort [-r] [-n]", "줄 정렬", ["-r  거꾸로", "-n  숫자 기준"]],
  uniq: ["uniq [-c]", "연속 중복 줄 없애기", ["-c  개수 붙이기"]],
  open: ["open 경로...", "알맞은 앱 창으로 열기 (xdg-open 과 같음)", []],
  echo: ["echo [문자열...]", "그대로 출력", []],
  clear: ["clear", "화면 지우기 (Ctrl+L)", []],
  history: ["history", "지금까지 친 명령", []],
  man: ["man 명령", "명령 설명서", []],
  help: ["help", "명령 목록", []],
  whoami: ["whoami", "사용자 이름", []],
  date: ["date", "지금 시각", []],
  uname: ["uname [-a]", "시스템 정보", []],
  fastfetch: ["fastfetch", "이 사이트 소개 카드 (neofetch 도 됨)", []],
  exit: ["exit", "터미널 닫기", []],
};

const KIND_CLASS: Record<string, string> = {
  md: "t-file", twinkle: "t-twinkle", ipynb: "t-nb", image: "t-img", pdf: "t-pdf", code: "t-code", text: "t-file",
};

export interface TerminalHandle { focus(): void }

export function mountTerminal(body: HTMLElement, onExit: () => void): TerminalHandle {
  let cwd = "~";
  let oldpwd = "~";
  let history: string[] = [];
  try { history = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]"); } catch { /* 없음 */ }
  let hIndex = history.length;
  let draft = "";
  let busy = false;
  const started = Date.now();

  const out = h("div", { class: "term-out", role: "log", "aria-live": "polite" });
  const prompt = h("span", { class: "term-prompt" });
  const input = h("input", { class: "term-input", type: "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "명령 입력" });
  const inputLine = h("div", { class: "term-input-line" }, prompt, input);
  const screen = h("div", { class: "term", tabindex: "-1" }, out, inputLine);
  body.replaceChildren(screen);

  const promptHtml = () =>
    `<span class="t-user">${USER}@${HOST}</span>:<span class="t-dir">${esc(cwd)}</span>$ `;
  const renderPrompt = () => (prompt.innerHTML = promptHtml());
  const print = (o: Out) => {
    const div = h("div", { class: "term-line" });
    if (o.html !== undefined) div.innerHTML = o.html;
    else div.textContent = o.text;
    out.append(div);
  };
  const printErr = (s: string) => print(line(s, `<span class="t-err">${esc(s)}</span>`));
  const scroll = () => (screen.scrollTop = screen.scrollHeight);

  // ── 경로 ──
  const resolve = (p: string): string => {
    if (p === "") return cwd;
    const absolute = p.startsWith("~") || p.startsWith("/");
    const rest = p.startsWith("~") ? p.slice(1) : p.startsWith("/") ? p.slice(1) : p;
    const stack = absolute ? [] : cwd.split("/").slice(1);
    for (const seg of rest.split("/")) {
      if (!seg || seg === ".") continue;
      if (seg === "..") stack.pop();
      else stack.push(seg);
    }
    return ["~", ...stack].join("/");
  };
  const rel = (abs: string) =>
    abs === cwd ? "." : abs.startsWith(cwd + "/") ? abs.slice(cwd.length + 1) : abs;
  const nameHtml = (n: FsNode, label = baseName(n.p)) => {
    const cls = n.t === "d" ? "t-dir" : (KIND_CLASS[n.k ?? ""] ?? "t-file");
    return `<span class="${cls} t-link" data-p="${esc(n.p)}" title="${esc(n.ti ?? n.p)}">${esc(label)}</span>`;
  };

  // ── 와일드카드 ──
  const globToRe = (g: string, flags = "") =>
    new RegExp("^" + g.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$", flags);
  const expandGlob = (fs: Fs, word: string): string[] => {
    const abs = resolve(word);
    const parts = abs.split("/");
    let paths = ["~"];
    for (const seg of parts.slice(1)) {
      if (/[*?]/.test(seg)) {
        const re = globToRe(seg);
        paths = paths.flatMap((p) => fs.children(p).filter((c) => re.test(baseName(c.p))).map((c) => c.p));
      } else paths = paths.map((p) => `${p}/${seg}`);
    }
    paths = paths.filter((p) => fs.get(p)).sort();
    if (!paths.length) return [word];
    // 사용자가 쓴 모양(상대/절대)을 지킨다
    return word.startsWith("~") || word.startsWith("/") ? paths : paths.map(rel);
  };

  // ── 옵션 해석: -abc, -n5, -n 5, -5 ──
  function getopt(args: string[], flags: string, valued: string): { opts: Record<string, string | true>; rest: string[]; bad?: string } {
    const opts: Record<string, string | true> = {};
    const rest: string[] = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a === "--") { rest.push(...args.slice(i + 1)); break; }
      if (/^-\d+$/.test(a) && valued.includes("n")) { opts.n = a.slice(1); continue; }
      if (a.startsWith("-") && a.length > 1 && !a.startsWith("--")) {
        for (let j = 1; j < a.length; j++) {
          const c = a[j];
          if (valued.includes(c)) {
            const v = a.slice(j + 1) || args[++i];
            if (v === undefined) return { opts, rest, bad: `-${c} 에 값이 필요합니다` };
            opts[c] = v;
            break;
          }
          if (!flags.includes(c)) return { opts, rest, bad: `잘못된 옵션 -- '${c}'` };
          opts[c] = true;
        }
      } else rest.push(a);
    }
    return { opts, rest };
  }
  const num = (v: string | true | undefined, d: number) => (typeof v === "string" && /^\d+$/.test(v) ? Number(v) : d);

  // 파일 인자 → (이름, 본문) 또는 stdin
  async function readInputs(cmd: string, files: string[], stdin: Out[] | null, fs: Fs) {
    const res: { name: string; text: string }[] = [];
    const err: string[] = [];
    if (!files.length) {
      res.push({ name: "", text: (stdin ?? []).map((o) => o.text).join("\n") });
      return { res, err };
    }
    const texts = await loadText();
    for (const f of files) {
      const abs = resolve(f);
      const n = fs.get(abs);
      if (!n) err.push(`${cmd}: ${f}: 그런 파일이나 폴더가 없습니다`);
      else if (n.t === "d") err.push(`${cmd}: ${f}: 폴더입니다`);
      else if (texts[n.lk ?? abs] === undefined) err.push(`${cmd}: ${f}: 바이너리 파일입니다 — open ${f} 로 여세요`);
      else res.push({ name: f, text: texts[n.lk ?? abs].replace(/\n$/, "") }); // 바로가기는 따라간다
    }
    return { res, err };
  }

  // ── 명령들 ──
  const commands: Record<string, Cmd> = {
    async ls({ args, piped }) {
      const { opts, rest, bad } = getopt(args, "latrR1h", "");
      if (bad) return fail(`ls: ${bad}`);
      const fs = await loadFs();
      const targets = rest.length ? rest : ["."];
      const res: Out[] = [];
      const err: string[] = [];
      const listDir = (dir: string, label: string, header: boolean) => {
        let kids = fs.children(dir).slice();
        kids.sort((a, b) => (opts.t ? (b.d ?? "").localeCompare(a.d ?? "") : baseName(a.p).localeCompare(baseName(b.p))));
        if (opts.r) kids.reverse();
        if (header) res.push(line(`${label}:`, `<span class="t-dim">${esc(label)}:</span>`));
        const entries: { n: FsNode; label: string }[] = kids.map((n) => ({ n, label: baseName(n.p) }));
        if (opts.a) {
          entries.unshift({ n: fs.get(dir)!, label: "." });
          const up = dir.includes("/") ? fs.get(dir.slice(0, dir.lastIndexOf("/"))) : fs.get(dir);
          entries.splice(1, 0, { n: up!, label: ".." });
        }
        if (opts.l) {
          res.push(line(`합계 ${entries.length}`));
          for (const { n, label: l } of entries) {
            const mode = n.t === "d" ? "drwxr-xr-x" : n.lk ? "lrwxrwxrwx" : "-rw-r--r--";
            const size = n.t === "d" ? 4096 : (n.s ?? 0);
            const sz = (opts.h ? humanSize(size) : String(size)).padStart(opts.h ? 5 : 7);
            const date = (n.d ?? "          ").padEnd(10);
            const title = n.lk ? ` -> ${n.lk}` : n.ti && l !== "." && l !== ".." ? `  # ${n.ti}` : n.lb ? `  # ${n.lb}` : "";
            res.push(line(`${mode} ${USER} ${sz} ${date} ${l}${title}`,
              `<span class="t-dim">${mode} ${USER} ${esc(sz)} ${esc(date)}</span> ${nameHtml(n, l)}${title ? `<span class="t-dim">${esc(title)}</span>` : ""}`));
          }
        } else if (opts["1"] || piped) {
          for (const { n, label: l } of entries) res.push(line(l, nameHtml(n, l)));
        } else if (entries.length) {
          res.push(line(entries.map((e) => e.label).join("  "), `<div class="term-cols">${entries.map((e) => nameHtml(e.n, e.label)).join("")}</div>`));
        }
        if (opts.R) for (const k of kids.filter((k) => k.t === "d")) {
          res.push(line(""));
          listDir(k.p, rel(k.p), true);
        }
      };
      const files = targets.filter((t) => fs.get(resolve(t))?.t === "f");
      const dirs = targets.filter((t) => fs.get(resolve(t))?.t === "d");
      for (const t of targets) if (!fs.get(resolve(t))) err.push(`ls: '${t}'에 접근할 수 없습니다: 그런 파일이나 폴더가 없습니다`);
      for (const f of files) {
        const n = fs.get(resolve(f))!;
        res.push(opts.l ? line(`-rw-r--r-- ${USER} ${n.s ?? 0} ${n.d ?? ""} ${f}`) : line(f, nameHtml(n, f)));
      }
      dirs.forEach((d, i) => {
        if (i > 0 || files.length) res.push(line(""));
        listDir(resolve(d), d, targets.length > 1 || !!opts.R);
      });
      return { out: res, err };
    },

    async cd({ args }) {
      const fs = await loadFs();
      const target = args[0] === "-" ? oldpwd : resolve(args[0] ?? "~");
      const n = fs.get(target);
      if (!n) return fail(`cd: ${args[0]}: 그런 파일이나 폴더가 없습니다`);
      if (n.t !== "d") return fail(`cd: ${args[0]}: 폴더가 아닙니다`);
      oldpwd = cwd;
      cwd = target;
      return ok(args[0] === "-" ? [line(cwd)] : []);
    },

    pwd: () => ok([line(cwd)]),

    async cat({ args, stdin }) {
      const { opts, rest, bad } = getopt(args, "n", "");
      if (bad) return fail(`cat: ${bad}`);
      const fs = await loadFs();
      const { res, err } = await readInputs("cat", rest, stdin, fs);
      const lines = res.flatMap((r) => r.text.split("\n"));
      const w = String(lines.length).length;
      return { out: lines.map((l, i) => line(opts.n ? `${String(i + 1).padStart(w + 4)}  ${l}` : l)), err };
    },

    async head(ctx) { return headTail("head", ctx); },
    async tail(ctx) { return headTail("tail", ctx); },

    async grep({ args, stdin }) {
      const { opts, rest, bad } = getopt(args, "irRnlcwvEFh", "ABC");
      if (bad) return fail(`grep: ${bad}`);
      const pattern = rest.shift();
      if (pattern === undefined) return fail("사용법: " + MANUAL.grep[0]);
      let src = opts.F ? pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : pattern;
      if (opts.w) src = `(?<![\\p{L}\\p{N}_])(?:${src})(?![\\p{L}\\p{N}_])`;
      let re: RegExp;
      try { re = new RegExp(src, `gu${opts.i ? "i" : ""}`); } catch {
        try { re = new RegExp(src, `g${opts.i ? "i" : ""}`); } catch { return fail(`grep: 잘못된 정규식: ${pattern}`); }
      }
      const recursive = opts.r || opts.R;
      const after = num(opts.A ?? opts.C, 0);
      const before = num(opts.B ?? opts.C, 0);
      const fs = await loadFs();
      const texts = await loadText();
      const err: string[] = [];

      // 대상 파일 목록
      let targets: { label: string; text: string; node?: FsNode }[] = [];
      const paths = rest.length ? rest : recursive ? ["."] : [];
      if (!paths.length) targets.push({ label: "", text: (stdin ?? []).map((o) => o.text).join("\n") });
      for (const p of paths) {
        const abs = resolve(p);
        const n = fs.get(abs);
        if (!n) { err.push(`grep: ${p}: 그런 파일이나 폴더가 없습니다`); continue; }
        if (n.t === "d") {
          if (!recursive) { err.push(`grep: ${p}: 폴더입니다`); continue; }
          for (const f of fs.all) {
            // grep -r 처럼 바로가기는 따라가지 않는다 (같은 글이 여러 번 나오지 않게)
            if (f.t === "f" && !f.lk && f.p.startsWith(abs + "/") && texts[f.p] !== undefined) {
              targets.push({ label: abs === "~" && p === "." ? rel(f.p) : rel(f.p), text: texts[f.p], node: f });
            }
          }
        } else if (texts[n.lk ?? abs] !== undefined) targets.push({ label: p, text: texts[n.lk ?? abs], node: n });
      }
      const showName = !opts.h && (recursive || targets.length > 1);
      const res: Out[] = [];
      for (const t of targets) {
        const lines = t.text.replace(/\n$/, "").split("\n");
        const hit = lines.map((l) => { re.lastIndex = 0; return re.test(l) !== !!opts.v; });
        const count = hit.filter(Boolean).length;
        const nameH = t.node ? nameHtml(t.node, t.label) : `<span class="t-grep-file">${esc(t.label)}</span>`;
        if (opts.l) { if (count) res.push(line(t.label, nameH)); continue; }
        if (opts.c) { res.push(line(showName ? `${t.label}:${count}` : String(count), showName ? `${nameH}<span class="t-dim">:</span>${count}` : String(count))); continue; }
        if (!count) continue;
        let last = -2;
        lines.forEach((l, i) => {
          const near = hit.slice(Math.max(0, i - after), i).some(Boolean) || hit.slice(i + 1, i + 1 + before).some(Boolean);
          if (!hit[i] && !near) return;
          if ((after || before) && last >= 0 && i > last + 1) res.push(line("--", `<span class="t-dim">--</span>`));
          last = i;
          const sep = hit[i] ? ":" : "-";
          const prefixT = (showName ? t.label + sep : "") + (opts.n ? `${i + 1}${sep}` : "");
          const prefixH = (showName ? `${nameH}<span class="t-dim">${sep}</span>` : "") + (opts.n ? `<span class="t-num">${i + 1}</span><span class="t-dim">${sep}</span>` : "");
          re.lastIndex = 0;
          const body = hit[i] && !opts.v ? esc(l).replace(new RegExp(re.source, re.flags), (m) => `<mark class="t-match">${m}</mark>`) : esc(l);
          res.push(line(prefixT + l, prefixH + body));
        });
      }
      // 이스케이프된 본문 안에서 다시 찾는 건 &,<,> 가 들어간 패턴에서 어긋날 수 있지만 표시용이라 괜찮다
      return { out: res, err };
    },

    async find({ args }) {
      const fs = await loadFs();
      let start = ".";
      let i = 0;
      if (args[0] && !args[0].startsWith("-")) { start = args[0]; i = 1; }
      let name: RegExp | null = null;
      let type: string | null = null;
      let maxdepth = Infinity;
      for (; i < args.length; i++) {
        const a = args[i], v = args[i + 1];
        if (a === "-name" || a === "-iname") { if (v === undefined) return fail(`find: ${a} 에 값이 필요합니다`); name = globToRe(v, a === "-iname" ? "i" : ""); i++; }
        else if (a === "-type") { if (v !== "f" && v !== "d" && v !== "l") return fail("find: -type 은 f, d, l(바로가기)"); type = v; i++; }
        else if (a === "-maxdepth") { maxdepth = Number(v); i++; }
        else return fail(`find: 알 수 없는 조건: ${a}`);
      }
      const root = resolve(start);
      if (!fs.get(root)) return fail(`find: '${start}': 그런 파일이나 폴더가 없습니다`);
      const res: Out[] = [];
      const visit = (n: FsNode, depth: number) => {
        const shown = start === "." ? "." + n.p.slice(root.length) : start.replace(/\/$/, "") + n.p.slice(root.length);
        const okName = !name || (n.p !== root && name.test(baseName(n.p)));
        const okType = !type || (type === "d" ? n.t === "d" : type === "l" ? !!n.lk : n.t === "f" && !n.lk);
        if (okName && okType) res.push(line(shown, n.t === "f" ? nameHtml(n, shown) : `<span class="t-dir">${esc(shown)}</span>`));
        if (n.t === "d" && depth < maxdepth) fs.children(n.p).slice().sort((a, b) => a.p.localeCompare(b.p)).forEach((c) => visit(c, depth + 1));
      };
      visit(fs.get(root)!, 0);
      return ok(res);
    },

    async tree({ args }) {
      const { opts, rest, bad } = getopt(args, "d", "L");
      if (bad) return fail(`tree: ${bad}`);
      const fs = await loadFs();
      const start = rest[0] ?? ".";
      const root = resolve(start);
      const node = fs.get(root);
      if (!node || node.t !== "d") return fail(`tree: ${start}: 폴더가 아닙니다`);
      const depthLimit = num(opts.L, Infinity);
      const res: Out[] = [line(start, `<span class="t-dir">${esc(start)}</span>`)];
      let dirs = 0, files = 0;
      const walk = (dir: string, prefix: string, depth: number) => {
        const kids = fs.children(dir).filter((k) => !opts.d || k.t === "d").sort((a, b) => a.p.localeCompare(b.p));
        kids.forEach((k, i) => {
          const last = i === kids.length - 1;
          const branch = prefix + (last ? "└── " : "├── ");
          k.t === "d" ? dirs++ : files++;
          const arrow = k.lk ? ` -> ${k.lk}` : "";
          res.push(line(branch + baseName(k.p) + arrow, `<span class="t-dim">${esc(branch)}</span>${nameHtml(k)}${arrow ? `<span class="t-dim">${esc(arrow)}</span>` : ""}`));
          if (k.t === "d" && depth + 1 < depthLimit) walk(k.p, prefix + (last ? "    " : "│   "), depth + 1);
        });
      };
      walk(root, "", 0);
      res.push(line(""), line(`폴더 ${dirs}개${opts.d ? "" : `, 파일 ${files}개`}`));
      return ok(res);
    },

    async wc({ args, stdin }) {
      const { opts, rest, bad } = getopt(args, "lwc", "");
      if (bad) return fail(`wc: ${bad}`);
      const fs = await loadFs();
      const { res, err } = await readInputs("wc", rest, stdin, fs);
      const all = !opts.l && !opts.w && !opts.c;
      const fmt = (t: string, name: string) => {
        const cols: number[] = [];
        if (all || opts.l) cols.push(t ? t.split("\n").length : 0);
        if (all || opts.w) cols.push(t.split(/\s+/).filter(Boolean).length);
        if (all || opts.c) cols.push(new TextEncoder().encode(t).length);
        return line(cols.map((c) => String(c).padStart(7)).join(" ") + (name ? ` ${name}` : ""));
      };
      const outs = res.map((r) => fmt(r.text, r.name));
      if (res.length > 1) outs.push(fmt(res.map((r) => r.text).join("\n"), "합계"));
      return { out: outs, err };
    },

    sort({ args, stdin }) {
      const { opts } = getopt(args, "rn", "");
      const lines = (stdin ?? []).slice();
      lines.sort((a, b) => (opts.n ? parseFloat(a.text) - parseFloat(b.text) : a.text.localeCompare(b.text)));
      if (opts.r) lines.reverse();
      return ok(lines);
    },

    uniq({ args, stdin }) {
      const { opts } = getopt(args, "c", "");
      const res: { o: Out; n: number }[] = [];
      for (const o of stdin ?? []) {
        const last = res[res.length - 1];
        if (last && last.o.text === o.text) last.n++;
        else res.push({ o, n: 1 });
      }
      return ok(res.map(({ o, n }) => (opts.c ? line(`${String(n).padStart(7)} ${o.text}`) : o)));
    },

    async tags({ args }) {
      const { opts, rest, bad } = getopt(args, "a", "");
      if (bad) return fail(`tags: ${bad}`);
      const fs = await loadFs();
      // tags 파일이름 → 그 파일의 태그
      if (rest.length) {
        const out: Out[] = [];
        for (const f of rest) {
          const n = fs.get(resolve(f));
          const real = n?.lk ? fs.get(n.lk) : n;
          if (!real || real.t !== "f") return fail(`tags: ${f}: 그런 파일이 없습니다`);
          out.push(line(`${f}: ${(real.tg ?? []).map((g) => "#" + g).join(" ") || "(태그 없음)"}`));
        }
        return ok(out);
      }
      const dirs = fs.children("~/tags").map((d) => ({ d, n: fs.children(d.p).length }));
      dirs.sort((a, b) => (opts.a ? (a.d.lb ?? "").localeCompare(b.d.lb ?? "", "ko") : b.n - a.n || (a.d.lb ?? "").localeCompare(b.d.lb ?? "", "ko")));
      return ok([
        ...dirs.map(({ d, n }) => line(`${String(n).padStart(4)}  #${d.lb}`, `<span class="t-num">${String(n).padStart(4)}</span>  ${nameHtml(d, "#" + (d.lb ?? ""))}`)),
        line(""),
        line(`태그 ${dirs.length}개 · ls ~/tags/<태그> 로 글 목록, 개요(Ctrl+K)에서 #태그 로도 찾을 수 있어요`, `<span class="t-dim">태그 ${dirs.length}개 · ls ~/tags/&lt;태그&gt; 로 글 목록, 개요(Ctrl+K)에서 #태그 로도 찾을 수 있어요</span>`),
      ]);
    },

    async open({ args }) {
      if (!args.length) return fail("사용법: open 경로...");
      const fs = await loadFs();
      const err: string[] = [];
      for (const a of args) {
        const n = fs.get(resolve(a));
        if (!n) err.push(`open: ${a}: 그런 파일이나 폴더가 없습니다`);
        else openPath({ path: n.lk ?? n.p, url: n.u, kind: n.t === "d" ? "dir" : n.k, title: n.ti });
      }
      return { out: [], err };
    },

    echo: ({ args }) => ok([line(args.join(" "))]),
    clear: () => { out.replaceChildren(); return ok(); },
    async blackhole({ args }) {
      const stop = args.length === 1 && args[0] === "--stop";
      const options: BlackHoleOptions = {};
      for (let i = 0; i < args.length && !stop; i++) {
        const arg = args[i];
        if (arg === "--time" && options.time === undefined) {
          const raw = args[++i] ?? "";
          const time = Number(raw);
          if (!/^\d+(\.\d+)?$/.test(raw) || time < 1 || time > 120) {
            return fail("blackhole: --time에 1~120초 사이의 숫자를 입력하세요.");
          }
          options.time = time;
        } else if (arg === "--binary" && !options.binary) options.binary = true;
        else if (arg === "--reverse" && !options.reverse) options.reverse = true;
        else return fail(`사용법: ${BLACK_HOLE_MANUAL[0]}`);
      }
      if (!await triggerBlackHole(stop ? null : options)) return fail("blackhole: 별자리를 불러오지 못했습니다.");
      return ok([line(stop ? "블랙홀 연출을 종료했습니다." : "블랙홀이 생성됐습니다.")]);
    },
    history: () => ok(history.map((c, i) => line(`${String(i + 1).padStart(5)}  ${c}`))),
    whoami: () => ok([line(USER)]),
    hostname: () => ok([line(HOST)]),
    date: () => ok([line(new Intl.DateTimeFormat("ko-KR", { dateStyle: "full", timeStyle: "medium", timeZone: "Asia/Seoul" }).format(new Date()) + " KST")]),
    uname: ({ args }) => ok([line(args.includes("-a") ? `ahrism-desktop ${HOST} 7.0-astro #1 SMP static x86_64 GNU/Web` : "ahrism-desktop")]),

    help: () => ok([
      line("쓸 수 있는 명령 (자세히: man <명령> 또는 <명령> --help)"),
      line(""),
      ...Object.entries(MANUAL).map(([k, [, desc]]) => line(`  ${k.padEnd(10)} ${desc}`, `  <span class="t-cmd">${k.padEnd(10)}</span> ${esc(desc)}`)),
      line(""),
      line("파이프(|)와 ;, 와일드카드(* ?), 따옴표를 쓸 수 있습니다. 결과의 파일 이름을 누르면 열립니다."),
      line("예) grep -rn 경사하강법 ~/posts | head -5"),
    ]),
    man: ({ args }) => (args[0] ? manPage(args[0]) : fail("어떤 설명서를 볼까요? 예: man grep")),

    async fastfetch() {
      const fs = await loadFs();
      const count = (prefix: string, kind?: string) =>
        fs.all.filter((n) => n.t === "f" && !n.lk && n.p.startsWith(prefix) && (!kind || n.k === kind)).length;
      const up = Math.round((Date.now() - started) / 1000);
      const visitors = await Promise.race([visits("TOTAL"), new Promise<null>((r) => setTimeout(() => r(null), 1500))]);
      const logo = [
        "   ▄▄▄▄▄▄▄   ",
        "  █▀     ▀█  ",
        "  █  ▄▀▄  █  ",
        "  █ █▄▄▄█ █  ",
        "  █ █   █ █  ",
        "  ▀▄▄▄▄▄▄▄▀  ",
      ];
      const info: [string, string][] = [
        ["", `${USER}@${HOST}`],
        ["", "─".repeat(16)],
        ["OS", "ahrism desktop (Astro 7)"],
        ["Shell", "ahsh 1.0"],
        ["Posts", `${count("~/posts")}개`],
        ["Twinkle", `${count("~/twinkle/", "twinkle")}개`],
        ["Projects", `${count("~/projects")}개`],
        ["Uptime", `${Math.floor(up / 60)}분 ${up % 60}초`],
        ...(visitors === null ? [] : [["Visitors", `${visitors.toLocaleString("ko-KR")}명`] as [string, string]]),
        ["Theme", "magenta #dc00c9 · blue #4a62ff"],
        ["GitHub", "github.com/ahrism10M501"],
      ];
      const rows = Math.max(logo.length, info.length);
      const res: Out[] = [];
      const observation = fs.get(OBSERVATION_PATH);
      for (let i = 0; i < rows; i++) {
        const l = logo[i] ?? " ".repeat(13);
        const [k, v] = info[i] ?? ["", ""];
        res.push(line(`${l}  ${k ? k + ": " : ""}${v}`, `<span class="t-logo">${esc(l)}</span>  ${k ? `<span class="t-key">${esc(k)}</span>: ` : i === 0 ? "" : ""}${i === 0 ? `<span class="t-user">${esc(v)}</span>` : esc(v)}`));
        if (k === "Twinkle" && observation) {
          const clue = "관측 로그에 미확인 신호 1건";
          const indent = " ".repeat(15);
          res.push(line(indent + clue, `${indent}<a class="t-twinkle t-link" data-p="${esc(observation.p)}" href="${esc(observation.u)}">${clue}</a>`));
        }
      }
      res.push(line("", `<span class="t-logo">${" ".repeat(13)}</span>  ${["#cccccc", "#dc00c9", "#4a62ff", "#a878ff", "#f0d264", "#ff5c5c"].map((c) => `<span class="t-swatch" style="background:${c}"></span>`).join("")}`));
      return ok(res);
    },

    exit: () => { onExit(); return ok(); },
    sudo: () => fail(`${USER} 은(는) sudoers 파일에 없습니다. 이 일은 보고됩니다.`),
  };
  commands.neofetch = commands.fastfetch;
  commands["xdg-open"] = commands.open;
  commands.ll = (ctx) => commands.ls({ ...ctx, args: ["-l", ...ctx.args] });
  commands.less = commands.more = ({ stdin, args }) => (args.length ? commands.cat({ args, stdin, piped: false }) : ok(stdin ?? []));
  for (const c of READ_ONLY) commands[c] = () => fail(`${c}: 읽기 전용 파일 시스템입니다`);

  async function headTail(which: "head" | "tail", { args, stdin }: Ctx): Promise<Result> {
    const { opts, rest, bad } = getopt(args, "", "n");
    if (bad) return fail(`${which}: ${bad}`);
    const n = num(opts.n, 10);
    const fs = await loadFs();
    const { res, err } = await readInputs(which, rest, stdin, fs);
    const outs: Out[] = [];
    res.forEach((r, i) => {
      if (res.length > 1) outs.push(line(`${i ? "\n" : ""}==> ${r.name} <==`));
      const lines = r.text.split("\n");
      outs.push(...(which === "head" ? lines.slice(0, n) : lines.slice(-n)).map((l) => line(l)));
    });
    // stdin 은 그대로 넘긴다 (색 유지)
    if (!rest.length && stdin) return { out: which === "head" ? stdin.slice(0, n) : stdin.slice(-n), err };
    return { out: outs, err };
  }

  function manPage(name: string): Result {
    const m = name === "blackhole" ? BLACK_HOLE_MANUAL : MANUAL[name === "neofetch" ? "fastfetch" : name === "xdg-open" ? "open" : name];
    if (!m) return fail(`${name} 에 대한 설명서가 없습니다`);
    const [usage, desc, opts] = m;
    return ok([
      line(`이름: ${name} — ${desc}`, `<span class="t-key">이름</span>: <span class="t-cmd">${esc(name)}</span> — ${esc(desc)}`),
      line(`사용법: ${usage}`, `<span class="t-key">사용법</span>: ${esc(usage)}`),
      ...(opts.length ? [line("옵션:", `<span class="t-key">옵션</span>:`), ...opts.map((o) => line(`  ${o}`))] : []),
    ]);
  }

  // ── 해석: 따옴표, 파이프, ; ──
  type Tok = { v: string; quoted: boolean; op?: boolean };
  function tokenize(src: string): Tok[] | string {
    const toks: Tok[] = [];
    let cur = "", quoted = false, has = false, q: string | null = null;
    const push = () => { if (has) toks.push({ v: cur, quoted }); cur = ""; quoted = false; has = false; };
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (q) {
        if (c === q) q = null;
        else if (c === "\\" && q === '"' && i + 1 < src.length) cur += src[++i];
        else cur += c;
        continue;
      }
      if (c === "'" || c === '"') { q = c; quoted = true; has = true; continue; }
      if (c === "\\" && i + 1 < src.length) { cur += src[++i]; has = true; continue; }
      if (/\s/.test(c)) { push(); continue; }
      if (c === "|" || c === ";" || c === ">" || c === "<") {
        push();
        let op = c;
        if (c === ">" && src[i + 1] === ">") { op = ">>"; i++; }
        if (c === "|" && src[i + 1] === "|") { op = "||"; i++; }
        toks.push({ v: op, quoted: false, op: true });
        continue;
      }
      cur += c;
      has = true;
    }
    if (q) return "따옴표가 닫히지 않았습니다";
    push();
    return toks;
  }

  async function runLine(src: string) {
    const toks = tokenize(src);
    if (typeof toks === "string") return printErr(`ahsh: ${toks}`);
    if (toks.some((t) => t.op && (t.v === ">" || t.v === ">>"))) return printErr("ahsh: 읽기 전용 파일 시스템이라 > 로 저장할 수 없습니다");
    if (toks.some((t) => t.op && (t.v === "<" || t.v === "||"))) return printErr("ahsh: 이 셸은 < 와 || 를 지원하지 않습니다");
    // ; 로 나눈 각 문장 = 파이프라인
    const statements: Tok[][] = [[]];
    for (const t of toks) t.op && t.v === ";" ? statements.push([]) : statements[statements.length - 1].push(t);
    for (const st of statements) {
      if (!st.length) continue;
      const stages: Tok[][] = [[]];
      for (const t of st) t.op && t.v === "|" ? stages.push([]) : stages[stages.length - 1].push(t);
      if (stages.some((s) => !s.length)) return printErr("ahsh: 파이프 앞뒤에 명령이 필요합니다");
      let stdin: Out[] | null = null;
      for (let i = 0; i < stages.length; i++) {
        const [name, ...rawArgs] = stages[i];
        const fs = rawArgs.some((a) => !a.quoted && /[*?]/.test(a.v)) ? await loadFs() : null;
        const args = rawArgs.flatMap((a) => (!a.quoted && fs && /[*?]/.test(a.v) ? expandGlob(fs, a.v) : [a.v]));
        const cmd = commands[name.v];
        let r: Result;
        if (!cmd) r = fail(`${name.v}: 명령을 찾을 수 없습니다. help 로 목록을 볼 수 있어요`);
        else if (args.includes("--help")) r = manPage(name.v);
        else {
          try {
            r = await cmd({ args, stdin, piped: i < stages.length - 1 });
          } catch {
            r = fail(`${name.v}: 실행하다 문제가 생겼습니다 (파일 목록을 받지 못했을 수 있어요)`);
          }
        }
        r.err.forEach(printErr);
        stdin = r.out;
      }
      (stdin ?? []).forEach(print);
    }
  }

  // ── 자동 완성 ──
  async function complete() {
    const value = input.value.slice(0, input.selectionStart ?? input.value.length);
    const after = input.value.slice(value.length);
    const m = value.match(/(\S*)$/)!;
    const word = m[1];
    const before = value.slice(0, value.length - word.length);
    const isCmd = !before.trim() || /[|;]\s*$/.test(before);
    let candidates: string[];
    let prefix = word;
    let base = "";
    if (isCmd) {
      candidates = Object.keys(commands).filter((c) => c.startsWith(word) && !READ_ONLY.includes(c)).sort();
    } else {
      const fs = await loadFs();
      const slash = word.lastIndexOf("/");
      base = slash >= 0 ? word.slice(0, slash + 1) : "";
      prefix = word.slice(slash + 1);
      const dir = resolve(base || ".");
      candidates = fs.children(dir)
        .filter((c) => baseName(c.p).startsWith(prefix))
        .map((c) => baseName(c.p) + (c.t === "d" ? "/" : ""))
        .sort();
    }
    if (!candidates.length) return;
    const common = candidates.reduce((a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(0, i); });
    let insert = common;
    if (candidates.length === 1 && !insert.endsWith("/")) insert += " ";
    if (candidates.length > 1 && common === prefix) {
      print(line(promptHtml().replace(/<[^>]+>/g, "") + input.value, promptHtml() + esc(input.value)));
      print(line(candidates.join("  "), `<div class="term-cols">${candidates.map((c) => `<span class="${c.endsWith("/") ? "t-dir" : "t-file"}">${esc(c)}</span>`).join("")}</div>`));
      scroll();
      return;
    }
    const next = before + (isCmd ? "" : base) + insert;
    input.value = next + after;
    input.setSelectionRange(next.length, next.length);
  }

  // ── 입력 ──
  input.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (busy) return;
      const cmd = input.value;
      print(line(`${USER}@${HOST}:${cwd}$ ${cmd}`, promptHtml() + esc(cmd)));
      input.value = "";
      draft = "";
      if (cmd.trim()) {
        if (history[history.length - 1] !== cmd) history.push(cmd);
        history = history.slice(-200);
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch { /* 저장 못 해도 됨 */ }
      }
      hIndex = history.length;
      busy = true;
      inputLine.hidden = true;
      try { await runLine(cmd); } finally {
        busy = false;
        inputLine.hidden = false;
        renderPrompt();
        input.focus({ preventScroll: true });
        scroll();
      }
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      if (hIndex === history.length) draft = input.value;
      hIndex = Math.min(history.length, Math.max(0, hIndex + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = hIndex === history.length ? draft : history[hIndex];
      const end = input.value.length;
      requestAnimationFrame(() => input.setSelectionRange(end, end));
    } else if (e.key === "Tab") {
      e.preventDefault();
      await complete();
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      out.replaceChildren();
    } else if (e.ctrlKey && e.key.toLowerCase() === "c" && !input.value.slice(input.selectionStart ?? 0, input.selectionEnd ?? 0)) {
      e.preventDefault();
      print(line(`${USER}@${HOST}:${cwd}$ ${input.value}^C`, promptHtml() + esc(input.value) + "^C"));
      input.value = "";
      hIndex = history.length;
      scroll();
    } else if (e.ctrlKey && e.key.toLowerCase() === "u") {
      e.preventDefault();
      input.value = "";
    }
  });
  // 결과의 파일 이름을 누르면 연다
  out.addEventListener("click", async (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-p]");
    if (!t) return;
    e.preventDefault();
    const n = (await loadFs()).get(t.dataset.p!);
    if (n) openPath({ path: n.lk ?? n.p, url: n.u, kind: n.t === "d" ? "dir" : n.k, title: n.ti });
  });
  // 빈 곳을 누르면 입력칸으로 (글자를 고르는 중이면 그대로)
  screen.addEventListener("mouseup", () => {
    if (!window.getSelection()?.toString()) input.focus({ preventScroll: true });
  });

  print(line("ahrism desktop · ahsh 1.0", `<span class="t-user">ahrism desktop</span> <span class="t-dim">· ahsh 1.0</span>`));
  print(line("help 로 명령어 목록, fastfetch 로 소개 카드를 볼 수 있어요. 읽기 전용입니다.", `<span class="t-dim">${esc("help 로 명령어 목록, fastfetch 로 소개 카드를 볼 수 있어요. 읽기 전용입니다.")}</span>`));
  renderPrompt();
  loadFs().catch(() => printErr("파일 목록(/fs.json)을 받지 못했습니다"));
  return { focus: () => input.focus({ preventScroll: true }) };
}
