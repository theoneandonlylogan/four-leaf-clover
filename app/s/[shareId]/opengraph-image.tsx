import { ImageResponse } from "next/og";
import { connection } from "next/server";
import { getShare } from "@/lib/play";
import { formatShort } from "@/lib/dates";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ shareId: string }>;
}) {
  await connection();
  const { shareId } = await params;
  const recap = await getShare(shareId);
  const labels = recap?.answers.map((answer) => answer.cloverLabel) ?? [
    "Clover",
    "Clover",
    "Clover",
    "Clover",
  ];
  const dateLabel = recap ? formatShort(recap.date) : "";
  const score = String(recap?.totalPoints ?? 0);
  const streak = String(recap?.streakAtSubmit ?? 0);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#143828",
          color: "#f4efe2",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 28,
              letterSpacing: 8,
              textTransform: "uppercase",
            }}
          >
            FOUR-LEAF CLOVER
          </div>
          <div style={{ display: "flex", marginTop: 12, fontSize: 28, opacity: 0.85 }}>
            {dateLabel}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "baseline",
            }}
          >
            <div style={{ display: "flex", fontSize: 120, lineHeight: 1 }}>{score}</div>
            <div style={{ display: "flex", fontSize: 40, marginLeft: 16, opacity: 0.7 }}>
              / 400
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 32, marginTop: 8 }}>
            {`Streak ${streak}`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {labels.map((label, index) => (
            <div
              key={`${label}-${index}`}
              style={{
                display: "flex",
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255,255,255,0.1)",
                borderRadius: 24,
                padding: 20,
                fontSize: 28,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
