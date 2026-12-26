import { describe, it, expect } from "vitest";
import {
  MAIN_CAMPAIGN_BANNERS,
  SIDE_PROMO_BANNERS,
} from "./landingBanners";

const PROTECTED_COMPOUNDS = [
  "Bản lĩnh",
  "bản lĩnh",
  "Tiết kiệm",
  "Đặc quyền",
  "lễ hội",
  "quý ông",
  "Thắt lưng",
  "thủ công",
  "phong thái",
  "Cơ khí",
  "tinh xảo",
  "thời gian",
  "lịch lãm",
  "đường khâu",
  "Điểm nhấn",
  "Tinh tế",
];

describe("landingBanners Vietnamese typography", () => {
  const allBanners = [...MAIN_CAMPAIGN_BANNERS, ...SIDE_PROMO_BANNERS];

  it("binds key Vietnamese compound words with non-breaking spaces in titles", () => {
    for (const banner of allBanners) {
      for (const phrase of PROTECTED_COMPOUNDS) {
        expect(
          banner.title.includes(phrase),
          `Banner "${banner.id}" title should use \\u00A0 instead of a regular space in "${phrase}"`
        ).toBe(false);
      }
    }
  });

  it("uses explicit two-line breaks for balanced banner headlines", () => {
    for (const banner of allBanners) {
      const lines = banner.title.split("\n");
      expect(lines.length).toBe(2);
      for (const line of lines) {
        expect(line.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
