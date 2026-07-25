import { describe, expect, it } from "vitest";
import { parseModelResponse, validateRequest } from "../app/api/gemini/route";

describe("Gemini request and response validation", () => {
  it("parses a valid JSON response from the provider", () => {
    const result = parseModelResponse('{"calmingPhrase":"Pause and breathe.","copingPlan":["Breathe"]}');

    expect(result.calmingPhrase).toBe("Pause and breathe.");
    expect(result.copingPlan).toEqual(["Breathe"]);
  });

  it("rejects malformed model responses instead of inventing medical guidance", () => {
    expect(() => parseModelResponse("not valid JSON")).toThrow();
  });

  it("accepts only supported actions and trims untrusted input", () => {
    const request = validateRequest({ action: "intervention", payload: { state: "  craving  " } });

    expect(request).toMatchObject({ action: "intervention", payload: { state: "craving" } });
    expect(validateRequest({ action: "unknown", payload: {} })).toBeNull();
  });
});
