import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => {
  cleanup();
  document.documentElement.lang = "";
  document.documentElement.dir = "";
});

describe("FRIENDS website", () => {
  it("renders the English homepage", () => {
    render(<App />);

    expect(
      screen.getByText("Big smiles for little listeners.")
    ).toBeInTheDocument();

    expect(screen.getByText("Music & Songs")).toBeInTheDocument();
  });

  it("switches the homepage to Hebrew and RTL", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "עברית" }));

    expect(
      screen.getByText("חיוכים גדולים לאוזניים קטנות.")
    ).toBeInTheDocument();

    expect(document.documentElement.lang).toBe("he");
    expect(document.documentElement.dir).toBe("rtl");
  });
});


