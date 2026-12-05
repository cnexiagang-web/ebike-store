import { ImageResponse } from "next/og";

export const alt =
  "Renform | Hvitevarer, kjøkkenutstyr og smarthus i Norge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "linear-gradient(135deg, #1C252C 0%, #2C3943 60%, #2F5D50 100%)",
          color: "#ffffff",
          padding: "60px 68px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #B44C2E, #963C22)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                width="34"
                height="34"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
                <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              </svg>
            </div>
            <span style={{ fontSize: "40px", fontWeight: 800 }}>Renform</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(242, 169, 148, 0.45)",
              background: "rgba(242, 169, 148, 0.14)",
              color: "#F2A994",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            renform.shop
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              display: "flex",
              fontSize: "54px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            Hvitevarer, kjøkkenutstyr og smarthus i Norge
          </div>
          <div
            style={{
              display: "flex",
              fontSize: "26px",
              color: "#CBD5DB",
              lineHeight: 1.4,
            }}
          >
            255 produkter fra 45 kjente merkevarer · Alle priser inkl. 25 % mva
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          {[
            "Gratis frakt i hele Norge",
            "30 dagers åpent kjøp",
            "Visa · Mastercard · Apple Pay · Google Pay",
          ].map((badge) => (
            <div
              key={badge}
              style={{
                display: "flex",
                padding: "12px 20px",
                borderRadius: "12px",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                color: "#FAF8F5",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              {badge}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
