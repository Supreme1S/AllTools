import { ImageResponse } from "next/og";

export const alt = "AllTools — каталог крипто-сервисов";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#0a0a0a",
          padding: "80px",
        }}
      >
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800, color: "#fafafa" }}>
          all
          <span style={{ color: "#7ee7c7" }}>tools</span>
        </div>
        <div style={{ marginTop: 28, fontSize: 40, color: "#a1a1aa", lineHeight: 1.35 }}>
          Каталог крипто-сервисов: биржи, кошельки, DeFi, ИИ и инфраструктура
        </div>
        <div style={{ marginTop: 40, fontSize: 30, color: "#52525b" }}>
          Тир-лист · разборы · обучение
        </div>
      </div>
    ),
    size,
  );
}
