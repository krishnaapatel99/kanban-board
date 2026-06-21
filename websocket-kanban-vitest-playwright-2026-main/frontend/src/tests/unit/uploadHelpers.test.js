import { describe, test, expect } from "vitest";
import { validateFile, isImageType } from "../../uploadHelpers";

function makeFakeFile({ type, size }) {
  // We don't need a real File object's binary content for validation logic,
  // just the type/size properties that validateFile reads.
  return { type, size };
}

describe("validateFile", () => {
  test("accepts a valid PNG image under the size limit", () => {
    const file = makeFakeFile({ type: "image/png", size: 1024 });
    expect(validateFile(file)).toEqual({ valid: true, error: null });
  });

  test("accepts a valid PDF under the size limit", () => {
    const file = makeFakeFile({ type: "application/pdf", size: 1024 });
    expect(validateFile(file)).toEqual({ valid: true, error: null });
  });

  test("rejects an unsupported file type", () => {
    const file = makeFakeFile({ type: "text/plain", size: 1024 });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/unsupported file type/i);
  });

  test("rejects a file over the 5MB size limit", () => {
    const file = makeFakeFile({ type: "image/png", size: 6 * 1024 * 1024 });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/too large/i);
  });

  test("rejects when no file is provided", () => {
    const result = validateFile(null);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/no file selected/i);
  });
});

describe("isImageType", () => {
  test("returns true for image mime types", () => {
    expect(isImageType("image/png")).toBe(true);
    expect(isImageType("image/jpeg")).toBe(true);
  });

  test("returns false for non-image mime types", () => {
    expect(isImageType("application/pdf")).toBe(false);
  });

  test("returns false for missing or invalid input", () => {
    expect(isImageType(undefined)).toBe(false);
    expect(isImageType(null)).toBe(false);
  });
});
