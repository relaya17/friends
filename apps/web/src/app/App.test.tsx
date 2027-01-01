import "@testing-library/jest-dom/vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isHomeCategoryKey } from "../features/home/routes";
import App from "./App";

vi.mock("../services/firebase", () => ({
  auth: { currentUser: null }
}));

afterEach(() => {
  cleanup();
  window.location.hash = "";
  document.documentElement.lang = "";
  document.documentElement.dir = "";
});

describe("Shosha website", () => {
  it("renders the English homepage", () => {
    render(<App />);

    expect(
      screen.getByText("Big smiles for little listeners.")
    ).toBeInTheDocument();
    expect(screen.getByText("Music & Songs")).toBeInTheDocument();
  });

  it("switches the homepage to Hebrew and RTL", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Change language" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "עברית" }));

    expect(
      screen.getByText("חיוכים גדולים לאוזניים קטנות.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "שושה" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("he");
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("switches to Arabic and keeps the page RTL", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "Change language" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "עברית" }));
    fireEvent.click(screen.getByRole("button", { name: "שינוי שפה" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "العربية" }));

    expect(
      screen.getByText("ابتسامات كبيرة لآذان صغيرة.")
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "شوشا" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("ar");
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("keeps every in-page link pointed at an existing section", () => {
    const { container } = render(<App />);
    const links = Array.from(
      container.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')
    );

    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const target = link.getAttribute("href")?.slice(1) ?? "";
      expect(
        document.getElementById(target) !== null || isHomeCategoryKey(target)
      ).toBe(true);
    }
  });

  it("opens a dedicated category page and returns to the home page", async () => {
    render(<App />);

    fireEvent.click(
      screen.getByRole("link", { name: "Discover Music & Songs" })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Music & Songs",
        level: 1
      })
    ).toBeInTheDocument();
    expect(window.location.hash).toBe("#music");
    expect(
      screen.getByRole("heading", {
        name: "More little adventures are on the way"
      })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("link", { name: "Back to Shosha home" })
    );

    await waitFor(() => {
      expect(
        screen.getByRole("heading", {
          name: "Big smiles for little listeners.",
          level: 1
        })
      ).toBeInTheDocument();
    });
  });

  it("opens a category page when loaded directly by its hash route", () => {
    window.location.hash = "#videos";

    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Videos", level: 1 })
    ).toBeInTheDocument();
  });
});
