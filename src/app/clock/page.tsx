import type { Metadata } from "next";
import { ClockScreen } from "@/components/clock/clock-screen";

export const metadata: Metadata = {
  title: "Clock",
};

export default function ClockPage() {
  return <ClockScreen />;
}
