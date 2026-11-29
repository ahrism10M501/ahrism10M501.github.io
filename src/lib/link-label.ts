// CV·Links 머리말 links의 키 → 화면에 쓸 이름 (모르는 키는 그대로)
const LABELS: Record<string, string> = {
  github: "GitHub", orcid: "ORCID", linkedin: "LinkedIn", youtube: "YouTube", email: "Email",
};
export const linkLabel = (key: string) => LABELS[key.toLowerCase()] ?? key;
