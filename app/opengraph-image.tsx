import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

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
          padding: "72px",
          backgroundColor: "#FAFAF9",
          color: "#171717",
          fontFamily: "sans-serif",
          border: "1px solid #E7E5E4",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div
            style={{
              width: "44px",
              height: "26px",
              borderRadius: "9999px",
              border: "2px solid #171717",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "2px",
                height: "24px",
                backgroundColor: "#171717",
              }}
            />
          </div>
          <span
            style={{
              fontSize: "24px",
              fontWeight: 600,
              letterSpacing: "-0.02em",
            }}
          >
            Capsule AI
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: "920px",
            }}
          >
            Switch AI models. Keep your project context.
          </div>
          <div
            style={{
              fontSize: "24px",
              lineHeight: 1.45,
              color: "#5F5F5A",
              maxWidth: "820px",
            }}
          >
            Turn long AI conversations into structured, versioned project
            memory across models.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #E7E5E4",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#5F5F5A",
          }}
        >
          <span>Architecture · Decisions · Open Tasks · Conventions</span>
          <span style={{ color: "#2F5BEA", fontWeight: 600 }}>
            ContextCapsule v1.0
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
