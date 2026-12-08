import { describe, expect, test } from "bun:test";
import { appStoreUrl, appsFor, detectPlatform, playStoreUrl } from "@/lib/apps";

describe("cross-promotion links", () => {
  test("Play link carries UTM tags in the referrer", () => {
    const url = new URL(playStoreUrl("com.example.app"));
    expect(url.searchParams.get("id")).toBe("com.example.app");
    expect(url.searchParams.get("referrer")).toBe(
      "utm_source=ayat-sahla&utm_medium=website&utm_campaign=cross_promo"
    );
  });

  test("App Store link carries the campaign token, and pt when configured", () => {
    expect(appStoreUrl("123", "")).toBe("https://apps.apple.com/app/id123?ct=ayat-sahla&mt=8");
    expect(new URL(appStoreUrl("123", "999")).searchParams.get("pt")).toBe("999");
  });

  test("each platform only sees its own store", () => {
    const ios = appsFor("ios");
    expect(ios.map((a) => a.app.id)).toEqual(["roi", "tarneemna"]);
    expect(ios.every((a) => a.links.every((l) => l.store === "app-store"))).toBe(true);

    const android = appsFor("android");
    expect(android.map((a) => a.app.id)).toEqual(["roi", "tarneemna"]);
    expect(android.every((a) => a.links.every((l) => l.store === "google-play"))).toBe(true);

    expect(appsFor("desktop").every((a) => a.links.length === 2)).toBe(true);
  });

  test("detects the platform from the user agent", () => {
    expect(detectPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe("ios");
    expect(detectPlatform("Mozilla/5.0 (Linux; Android 14; Pixel 8)")).toBe("android");
    expect(detectPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
  });
});
