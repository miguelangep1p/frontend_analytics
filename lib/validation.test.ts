import { describe, expect, it } from "vitest";
import { validateCsvFile, validatePredictionForm } from "./validation";

describe("form validation", () => {
  it("rechaza archivos que no sean CSV", () => {
    expect(validateCsvFile(null)).toMatch(/CSV/);
    expect(validateCsvFile(new File(["x"], "events.txt"))).toMatch(/CSV/);
    expect(validateCsvFile(new File(["x"], "events.csv"))).toBeNull();
  });

  it("requiere cliente, modelo y una fecha no futura", () => {
    expect(validatePredictionForm("", "model", "2020-01-01")).toMatch(/campos/);
    expect(validatePredictionForm("1", "model", "2999-01-01")).toMatch(/futuro/);
    expect(validatePredictionForm("1", "model", "2020-01-01")).toBeNull();
  });
});
