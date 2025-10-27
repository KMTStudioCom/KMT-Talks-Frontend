import { getCourseInfo } from "../getCourseData";
import { createOgImage, OgBase } from "@/lib/og";
type Props = {
  params: Promise<{ id: string }>;
};
export async function GET(request: Request, { params }: Props) {
  const id = (await params).id;
  const data = await getCourseInfo(id);
  return createOgImage(
    <OgBase>
      <div
        style={{
          fontSize: 56,
          fontWeight: "bold",
          color: "#FFF",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
        }}
      >
        {data.name}
      </div>
      <div
        style={{
          fontSize: 40,
          fontWeight: "bold",
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
        }}
      >
        {data.tutors.map((x: any) => x.name)?.join("、")}
      </div>
      <div
        style={{
          fontSize: 32,
          textOverflow: "ellipsis",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
        }}
      >
        {data.description}
      </div>
    </OgBase>,
  );
}
