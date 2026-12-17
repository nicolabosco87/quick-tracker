import { describe, expect, it } from "vitest";
import { de, en, es, fr, it as italian } from "./index";
import { resolveLanguage } from "./languages";
import { translate } from "./translate";

const catalogs = { it: italian, fr, es, de };

describe("resolveLanguage", () => {
  it("keeps a supported language", () => {
    expect(resolveLanguage("it")).toBe("it");
    expect(resolveLanguage("fr")).toBe("fr");
    expect(resolveLanguage("es")).toBe("es");
    expect(resolveLanguage("de")).toBe("de");
    expect(resolveLanguage("en")).toBe("en");
  });

  it("falls back to English", () => {
    expect(resolveLanguage(undefined)).toBe("en");
    expect(resolveLanguage(null)).toBe("en");
    expect(resolveLanguage("pt")).toBe("en");
  });
});

describe("translate", () => {
  it("returns the English copy by default", () => {
    expect(translate("en", "nav.settings")).toBe("Settings");
  });

  it("returns the selected language and fills placeholders", () => {
    expect(translate("it", "nav.settings")).toBe("Impostazioni");
    expect(translate("de", "export.trackCount.other", { count: 3 })).toBe("3 Einträge");
  });

  it("leaves an unknown placeholder in place", () => {
    expect(translate("en", "table.durationValue", {})).toBe("{duration} min");
  });
});

describe("catalogs", () => {
  it.each(Object.entries(catalogs))("%s has every English message", (_code, messages) => {
    expect(Object.keys(messages).sort()).toEqual(Object.keys(en).sort());

    Object.values(messages).forEach((value) => {
      expect(value.trim().length).toBeGreaterThan(0);
    });
  });
});
