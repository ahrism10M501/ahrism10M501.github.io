// 노트북 그림 출력을 파일로: /nb/<노트북 id>/<셀>-<출력>.png (src/lib/notebook.ts)
import type { APIRoute, GetStaticPaths } from "astro";
import { getCollection } from "astro:content";
import { notebookImages } from "../../lib/notebook";

export const getStaticPaths: GetStaticPaths = async () => {
  const books = await getCollection("notebooks");
  return books.flatMap((e) =>
    notebookImages(e.id, (e.data as any).cells).map((img) => ({ params: { file: img.path }, props: { ...img } })),
  );
};

export const GET: APIRoute = ({ props }) =>
  new Response(Buffer.from(props.base64 as string, "base64"), { headers: { "Content-Type": props.mime as string } });
