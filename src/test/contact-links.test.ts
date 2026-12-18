import { describe, expect, it } from "vitest";
import { contact, whatsappUrl } from "@/lib/brand";

describe("company contact links", () => {
  it("uses the supplied company phone number for telephone and WhatsApp", () => {
    expect(contact.phone).toBe("+256789279607");
    expect(whatsappUrl(contact.whatsapp)).toBe("https://wa.me/256789279607");
  });
  it("accepts international phone formatting from website settings", () => {
    expect(whatsappUrl("+256 789 279 607")).toBe("https://wa.me/256789279607");
  });
  it("uses the official company email for public mailto links", () => {
    expect(contact.email).toBe("impactgrid256@gmail.com");
  });
});