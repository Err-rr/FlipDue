export type Platform = "android" | "iphone" | "laptop";

/**
 * Which install steps to show first. iPads report themselves as Macs since
 * iPadOS 13, so a "Mac" with a touch screen counts as an iPhone/iPad.
 */
export function detectPlatform(userAgent: string, maxTouchPoints = 0): Platform {
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "iphone";
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return "iphone";
  return "laptop";
}
