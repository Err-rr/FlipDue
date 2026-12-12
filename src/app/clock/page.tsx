import type { Metadata } from "next";
import { FlipClock } from "@/components/flip/flip-clock";

export const metadata: Metadata = {
  title: "Clock",
};

export default function ClockPage() {
  return (
    <main className="flex flex-1 items-center justify-center min-h-dvh">
      <FlipClock format="24h" showSeconds cardWidth="min(28vw, 60vh)" />
    </main>
  );
}
