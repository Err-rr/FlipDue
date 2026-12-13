import { JetBrains_Mono, Nunito, Oswald, Permanent_Marker, Roboto_Slab } from "next/font/google";

// The extra clock fonts. Not preloaded: the browser only downloads one when a
// clock actually uses it. Inter Tight (the default) is loaded in the layout.
const oswald = Oswald({ variable: "--font-clock-oswald", subsets: ["latin"], weight: ["600"], preload: false });
const slab = Roboto_Slab({ variable: "--font-clock-slab", subsets: ["latin"], weight: ["700"], preload: false });
const nunito = Nunito({ variable: "--font-clock-nunito", subsets: ["latin"], weight: ["800"], preload: false });
const mono = JetBrains_Mono({ variable: "--font-clock-mono", subsets: ["latin"], weight: ["700"], preload: false });
const marker = Permanent_Marker({ variable: "--font-clock-marker", subsets: ["latin"], weight: "400", preload: false });

/** Class names that define the clock font variables; put them on <html>. */
export const clockFontVariables = [oswald, slab, nunito, mono, marker].map((f) => f.variable).join(" ");
