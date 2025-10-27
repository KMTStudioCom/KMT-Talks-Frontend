import { createOgImage, OgBase } from "@/lib/og";

// 加密金鑰設定
const key = crypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(process.env.OG_SECRET_KEY || "default_og_secret"),
  { name: "HMAC", hash: { name: "SHA-256" } },
  false,
  ["sign"],
);

// 將 ArrayBuffer 轉換為十六進制字串
function toHex(arrayBuffer: ArrayBuffer) {
  return Array.prototype.map
    .call(new Uint8Array(arrayBuffer), (n) => n.toString(16).padStart(2, "0"))
    .join("");
}

// 課程資料介面
interface CourseData {
  title: string;
  subtitle: string;
  description: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const dataParam = searchParams.get("data");
  const token = searchParams.get("token");

  // 檢查必要參數
  if (!dataParam || !token) {
    return new Response("Missing data or token parameter.", { status: 400 });
  }

  try {
    // 驗證 token - 使用 data 參數來生成驗證 token
    const verifyToken = toHex(
      await crypto.subtle.sign(
        "HMAC",
        await key,
        new TextEncoder().encode(dataParam),
      ),
    );

    if (token !== verifyToken) {
      return new Response("Invalid token.", { status: 401 });
    }

    // 解析課程資料
    const data: CourseData = JSON.parse(decodeURIComponent(dataParam));

    // 驗證必要欄位
    if (!data.title || !data.subtitle || !data.description) {
      return new Response(
        "Invalid data format. Required fields: title, subtitle, description.",
        { status: 400 },
      );
    }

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
          {data.title}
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
          {data.subtitle}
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
  } catch (error) {
    console.error("OG generation error:", error);
    return new Response("Failed to generate OG image.", { status: 500 });
  }
}
