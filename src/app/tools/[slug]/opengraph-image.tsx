import { ImageResponse } from "next/og";
import { getServiceBySlug } from "@/lib/catalog/queries";

export const alt = "Карточка сервиса — AllTools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type Props = { params: Promise<{ slug: string }> };

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);

  const name = service?.name ?? "AllTools";
  const domain = service?.domain ?? "alltools.tools";
  const description = (service?.short_description ?? "Каталог крипто-сервисов").slice(0, 180);
  const category = service?.category ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0a",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          {category ? (
            <div style={{ display: "flex", fontSize: 26, color: "#7ee7c7", letterSpacing: 2 }}>
              {category.toUpperCase()}
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              marginTop: 18,
              fontSize: 76,
              fontWeight: 800,
              color: "#fafafa",
            }}
          >
            {name}
          </div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 28, color: "#52525b" }}>
            {domain}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 32,
              fontSize: 34,
              color: "#a1a1aa",
              lineHeight: 1.35,
            }}
          >
            {description}
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 34, fontWeight: 800, color: "#fafafa" }}>
          all
          <span style={{ color: "#7ee7c7" }}>tools</span>
        </div>
      </div>
    ),
    size,
  );
}
