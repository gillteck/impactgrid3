import { describe, expect, it } from "vitest";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-config";

describe("external website database", () => {
  it("uses the project URL supplied by the owner", () => {
    expect(SUPABASE_URL).toBe("https://vnwkmnmmcdnicncfkwqt.supabase.co");
  });

  it("uses the matching publishable key supplied by the owner", () => {
    expect(SUPABASE_PUBLISHABLE_KEY).toBe("sb_publishable_dNbhAebt0lszngyt3HX5kw_R9NH99nt");
  });
});
