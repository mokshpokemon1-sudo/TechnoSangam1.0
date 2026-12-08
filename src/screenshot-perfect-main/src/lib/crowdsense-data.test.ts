import { describe, expect, it } from "vitest";

import { simhasthaDates } from "@/lib/crowdsense-data";

describe("CrowdSense Simhastha dates", () => {
  it("includes the 2 Aug 2027 first Amrut Snan in Nashik", () => {
    expect(simhasthaDates[0]).toMatchObject({
      date: "2 Aug 2027",
      event: "First Amrut Snan",
      place: "Nashik",
    });
  });

  it("includes the 31 Aug 2027 second Amrut Snan in Nashik", () => {
    expect(simhasthaDates[1]).toMatchObject({
      date: "31 Aug 2027",
      event: "Second Amrut Snan",
      place: "Nashik",
    });
  });

  it("includes the 11 Sep 2027 Amrut Snan in Nashik", () => {
    expect(simhasthaDates[2]).toMatchObject({
      date: "11 Sep 2027",
      event: "Amrut Snan",
      place: "Nashik",
    });
  });

  it("includes the 12 Sep 2027 Amrut Snan in Trimbakeshwar", () => {
    expect(simhasthaDates[3]).toMatchObject({
      date: "12 Sep 2027",
      event: "Amrut Snan",
      place: "Trimbakeshwar",
    });
  });
});