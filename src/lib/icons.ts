// 파일 종류 → Lucide 아이콘 이름 (탐색기·Files·창 제목줄·독이 같이 쓴다)
export const FILE_ICON: Record<string, string> = {
  dir: "folder", md: "file-text", ipynb: "notebook-text", twinkle: "sticky-note",
  pdf: "file", image: "image", code: "file-code", text: "file", url: "link",
};
export const iconFor = (kind: string) => FILE_ICON[kind] ?? "file";
