import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("./firebase", () => ({
  auth: {},
  missingFirebaseConfig: []
}));

vi.mock("firebase/auth", () => ({
  GoogleAuthProvider: class {},
  onAuthStateChanged: (
    _auth: unknown,
    callback: (user: null) => void
  ) => {
    callback(null);
    return () => undefined;
  },
  signInWithEmailAndPassword: vi.fn(),
  signInWithPopup: vi.fn(),
  signOut: vi.fn()
}));

describe("Admin access gate", () => {
  it("shows sign-in and keeps the admin dashboard hidden without a Firebase session", async () => {
    render(<App />);

    expect(await screen.findByRole("heading", {
      name: "כניסה מאובטחת למרכז הניהול"
    })).not.toBeNull();
    expect(screen.queryByText("הרשאת מנהל אומתה")).toBeNull();
    expect(
      screen.getByText("אין אפשרות ליצור חשבון מנהל מתוך מסך זה.")
    ).not.toBeNull();
  });
});
