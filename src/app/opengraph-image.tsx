import { ImageResponse } from "next/og";

export const alt =
  "Great Achievers International Schools — Daura and Zango Campuses, Katsina State";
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
          justifyContent: "space-between",
          padding: "70px",
          background:
            "linear-gradient(120deg, #21113e 0%, #32165e 52%, #24113f 100%)",
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "20px",
              background: "linear-gradient(145deg, #a36af2, #6830c2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "34px",
              fontWeight: 800,
            }}
          >
            GA
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "24px", fontWeight: 800 }}>
              Great Achievers International Schools
            </div>
            <div style={{ fontSize: "18px", color: "#cbb3ff" }}>
              Daura &amp; Zango Campuses · Katsina State, Nigeria
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 800,
              lineHeight: 1.1,
              maxWidth: "980px",
            }}
          >
            Nurturing confident learners from early years through secondary
            school.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#d9c8ff",
            }}
          >
            Smart &amp; Islamiya · Primary · JSS · SSS Science &amp; Art
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.2)",
            paddingTop: "26px",
            fontSize: "22px",
            color: "#e6d9ff",
          }}
        >
          <span>Honesty and Self Confidence</span>
          <span>great-achievers-international-schoo.vercel.app</span>
        </div>
      </div>
    ),
    size,
  );
}