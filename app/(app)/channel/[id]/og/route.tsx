import { getGroup } from "../getGroup";
import { createOgImage, OgBase } from "@/lib/og";
type Props = {
  params: Promise<{ id: string }>;
};
export async function GET(request: Request, { params }: Props) {
  const id = (await params).id;
  const data = await getGroup(id);
  return createOgImage(
    <OgBase>
      <div
        style={{
          fontSize: 72,
          fontWeight: "bold",
          color: "#FFF",
        }}
      >
        {data.name}
      </div>
      <div
        style={{
          fontSize: 48,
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
