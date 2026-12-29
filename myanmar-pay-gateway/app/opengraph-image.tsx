import { ImageResponse } from "next/og";

export const alt = "MyanmarPay Gateway - Myanmar Payment Gateway for Merchants";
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
          padding: "64px",
          background: "linear-gradient(135deg, #072f66 0%, #0b4ea2 55%, #1266cc 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "18px",
              background: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0b4ea2",
              fontSize: "28px",
              fontWeight: 900,
              letterSpacing: "-0.04em",
            }}
          >
            MM
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "30px", fontWeight: 800, letterSpacing: "-0.02em" }}>
              MyanmarPay Gateway
            </span>
            <span style={{ fontSize: "18px", color: "#bae6fd" }}>
              Unified Merchant Payment Platform
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "920px" }}>
          <div style={{ fontSize: "54px", fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.03em" }}>
            Accept Myanmar Digital Payments Effortlessly
          </div>
          <div style={{ fontSize: "24px", color: "#e0f2fe", lineHeight: 1.4 }}>
            Register your shop, verify callback URLs, and accept local wallets and bank transfers in one integration.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
          {["KBZPay", "AYA Pay", "WavePay", "uabPay", "CB Pay", "Myanmar Banks"].map(
            (provider) => (
              <div
                key={provider}
                style={{
                  padding: "10px 20px",
                  borderRadius: "9999px",
                  background: "rgba(255, 255, 255, 0.14)",
                  border: "1px solid rgba(255, 255, 255, 0.28)",
                  fontSize: "18px",
                  fontWeight: 600,
                  color: "#ffffff",
                }}
              >
                {provider}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
