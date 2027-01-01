import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TapDiscoverGame from "./TapDiscoverGame";

describe("TapDiscoverGame", () => {
  it("supports large touch-friendly targets, discovery, pause and replay", () => {
    const onExit = vi.fn();
    render(
      <TapDiscoverGame ageGroup="1-2" locale="en" onExit={onExit} />
    );

    const sun = screen.getByRole("button", { name: "Discover Sun" });
    expect(sun).toHaveStyle({ "min-height": "136px" });
    fireEvent.click(sun);
    expect(screen.getByText("1 of 6 discovered")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(screen.getByRole("button", { name: "Keep playing" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    fireEvent.click(screen.getByRole("button", { name: "Keep playing" }));

    for (const label of ["Rainbow", "Star", "Flower", "Moon", "Cloud"]) {
      fireEvent.click(screen.getByRole("button", { name: `Discover ${label}` }));
    }

    expect(
      screen.getByText("You found every little surprise. Wonderful exploring!")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Play again" }));
    expect(screen.getByText("0 of 6 discovered")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Leave game" }));
    expect(onExit).toHaveBeenCalledOnce();
  });
});
