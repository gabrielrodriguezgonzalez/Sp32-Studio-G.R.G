import { describe, expect, it } from "vitest";
import { hashRouteUrl } from "./insights-url";

describe("hashRouteUrl", () => {
  it("promotes the hash route to the path", () => {
    expect(hashRouteUrl("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/#/lessons/R3")).toBe(
      "https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/lessons/R3",
    );
  });

  it("keeps the route's query string", () => {
    expect(hashRouteUrl("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/#/lessons/R3?variant=v2")).toBe(
      "https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/lessons/R3?variant=v2",
    );
  });

  it("maps the home route to the root", () => {
    expect(hashRouteUrl("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/#/")).toBe("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/");
  });

  it("leaves URLs without a hash route alone", () => {
    expect(hashRouteUrl("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/")).toBe("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/");
    expect(hashRouteUrl("https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/#main")).toBe(
      "https://gabrielrodriguezgonzalez.github.io/Sp32-Studio-G.R.G/#main",
    );
  });

  it("returns something that is not a URL unchanged", () => {
    expect(hashRouteUrl("not a url")).toBe("not a url");
  });
});
