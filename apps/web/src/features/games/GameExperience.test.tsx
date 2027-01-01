import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GameExperience from "./GameExperience";
import type { ParentChildProfile } from "./game-service";

const mocks = vi.hoisted(() => ({
  loadParentChildren: vi.fn(),
  loadChildParentalSettings: vi.fn()
}));

vi.mock("firebase/auth", () => ({
  onAuthStateChanged: (
    _auth: unknown,
    callback: (user: unknown) => void
  ) => {
    queueMicrotask(() => callback({ getIdToken: async () => "parent-token" }));
    return () => undefined;
  }
}));

vi.mock("../../services/firebase", () => ({ auth: {} }));

vi.mock("./game-service", () => ({
  loadParentChildren: mocks.loadParentChildren,
  loadChildParentalSettings: mocks.loadChildParentalSettings,
  evaluateTapDiscoverAccess: () => ({
    ageGroup: "1-2",
    decision: { allowed: false, reason: "daily-usage-unavailable" }
  })
}));

const onlyChild: ParentChildProfile = {
  id: "child-1",
  displayName: "Sam",
  birthDate: "2025-06-15",
  isActive: true
};

function renderExperience() {
  return render(
    <GameExperience
      locale="en"
      direction="ltr"
      onOpenAuth={vi.fn()}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.loadChildParentalSettings.mockResolvedValue(null);
});

afterEach(cleanup);

describe("GameExperience child profile selection", () => {
  it("automatically uses the only child without showing a selector", async () => {
    mocks.loadParentChildren.mockResolvedValue([onlyChild]);
    renderExperience();

    expect(
      await screen.findByText("Selected child profile: Sam")
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(mocks.loadChildParentalSettings).toHaveBeenCalledWith(
        onlyChild.id,
        expect.any(Function)
      );
    });
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(
      await screen.findByText(
        "This profile has a daily time limit, but daily usage cannot be verified yet. The game is blocked for safety."
      )
    ).toBeInTheDocument();
  });

  it("requires selection when multiple child profiles exist", async () => {
    mocks.loadParentChildren.mockResolvedValue([
      onlyChild,
      { ...onlyChild, id: "child-2", displayName: "Alex" }
    ]);
    renderExperience();

    expect(
      await screen.findByRole("combobox", { name: "Choose a child profile" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Choose a profile to check its game permissions.")
    ).toBeInTheDocument();
    expect(mocks.loadChildParentalSettings).not.toHaveBeenCalled();
  });

  it("tells the parent to create a child profile when none exist", async () => {
    mocks.loadParentChildren.mockResolvedValue([]);
    renderExperience();

    expect(
      await screen.findByText(
        "No child profile exists yet. Create a child profile in the parent area before playing."
      )
    ).toBeInTheDocument();
  });
});
