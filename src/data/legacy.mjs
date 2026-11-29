// 예전 사이트(Jinja2) 주소 → 새 주소. astro.config.mjs 의 redirects 와
// /twinkle/#옛-슬러그 해시 연결(window-manager)이 같이 쓴다.

export const legacyRedirects = {
  "/blog": "/posts/",
  "/about": "/cv/",
  "/graph": "/",
  "/github": "https://github.com/ahrism10M501",
  "/posts/simple_ALU": "/posts/2025/simple-alu/",
  "/posts/python-performance": "/posts/2026/python-performance/",
  "/posts/nn1": "/posts/2026/nn1/",
  "/posts/nn2": "/posts/2026/nn2/",
  "/posts/nn3": "/posts/2026/nn3/",
  "/posts/matplotlib1": "/posts/2026/matplotlib1/",
  "/posts/Gaussian_ Z-score_Normalization": "/posts/2026/zscore-normalization/",
};

// 예전 Twinkle 은 한 페이지에 모여 있었고 /twinkle/#<파일 이름> 으로 가리켰다.
export const legacyTwinkleHashes = {
  "2026-04-25-memorycraft": "/twinkle/2026/memorycraft/",
  "2026-04-27-agentDrivenDev": "/twinkle/2026/agent-driven-dev/",
  "2026-04-28-leader": "/twinkle/2026/leader/",
  "2026-04-28-responsibility": "/twinkle/2026/responsibility/",
};
