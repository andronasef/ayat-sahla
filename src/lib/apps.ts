export type Platform = "ios" | "android" | "desktop";

export interface PromotedApp {
  id: string;
  name: string;
  tagline: string;
  icon: string;
  /** App Store id (the digits after "id"), if the app is on iOS. */
  appStoreId?: string;
  /** Google Play package name, if the app is on Android. */
  playPackage?: string;
}

/** Our other apps, shown in the "تطبيقاتنا" section. */
export const PROMOTED_APPS: PromotedApp[] = [
  {
    id: "roi",
    name: "روعي",
    tagline: "احفظ آياتك وصلّي لحبايبك كل يوم.",
    icon: "/apps/roi.png",
    appStoreId: "6839772282",
    playPackage: "com.increasinglabs.roi",
  },
  {
    id: "tarneemna",
    name: "ترانيمنا",
    tagline: "دوّر على الترانيم واسمعها ونزّلها.",
    icon: "/apps/tarneemna.png",
    appStoreId: "6822359804",
    playPackage: "com.increase.tarneemna",
  },
];

const SOURCE = "ayat-sahla";

/** Google Play link; the referrer carries UTM tags into Play Console's acquisition reports. */
export function playStoreUrl(pkg: string): string {
  const referrer = `utm_source=${SOURCE}&utm_medium=website&utm_campaign=cross_promo`;
  return `https://play.google.com/store/apps/details?id=${encodeURIComponent(pkg)}&referrer=${encodeURIComponent(referrer)}`;
}

/**
 * App Store link. Apple ignores utm_*: it counts a campaign (ct) only together with the
 * provider token (pt) from App Store Connect, so set APPLE_PROVIDER_TOKEN to track installs.
 */
export function appStoreUrl(id: string, providerToken = process.env.APPLE_PROVIDER_TOKEN): string {
  const params = new URLSearchParams({ ct: SOURCE, mt: "8" });
  if (providerToken) params.set("pt", providerToken);
  return `https://apps.apple.com/app/id${id}?${params}`;
}

export interface StoreLink {
  store: "app-store" | "google-play";
  url: string;
}

/** The store buttons to show for one app on this visitor's device. */
export function storeLinks(app: PromotedApp, platform: Platform): StoreLink[] {
  const ios = app.appStoreId ? { store: "app-store" as const, url: appStoreUrl(app.appStoreId) } : null;
  const android = app.playPackage ? { store: "google-play" as const, url: playStoreUrl(app.playPackage) } : null;
  if (platform === "ios") return ios ? [ios] : [];
  if (platform === "android") return android ? [android] : [];
  return [ios, android].filter((l): l is StoreLink => l !== null);
}

/** Apps that have something to offer on this platform. */
export function appsFor(platform: Platform): { app: PromotedApp; links: StoreLink[] }[] {
  return PROMOTED_APPS.map((app) => ({ app, links: storeLinks(app, platform) })).filter((a) => a.links.length > 0);
}

export function detectPlatform(userAgent: string | null | undefined): Platform {
  const ua = userAgent || "";
  if (/iPad|iPhone|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}
