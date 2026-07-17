import { describe, expect, it } from "vitest";
import { validateCsvFile, validatePredictionForm } from "./validation";

describe("form validation", () => {
  it("rechaza archivos que no sean CSV", () => {
    expect(validateCsvFile(null)).toMatch(/CSV/);
    expect(validateCsvFile(new File(["x"], "events.txt"))).toMatch(/CSV/);
    expect(validateCsvFile(new File(["x"], "events.csv"))).toBeNull();
  });

  it("requiere cliente y una fecha no futura", () => {
    expect(validatePredictionForm("", "2020-01-01")).toMatch(/campos/);
    expect(validatePredictionForm("1", "2999-01-01")).toMatch(/futuro/);
    expect(validatePredictionForm("1", "2020-01-01")).toBeNull();
  });
});
