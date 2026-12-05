import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({
  useAuth: vi.fn(),
}));

function renderWithRouter(allowedRoles) {
  return render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route path="/" element={<div>Home Page</div>} />
        <Route
          path="/protected"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <div>Secret Content</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("ProtectedRoute", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects unauthenticated user to /login", () => {
    useAuth.mockReturnValue({ user: null });
    renderWithRouter(["admin"]);
    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("redirects unauthorized role to /", () => {
    useAuth.mockReturnValue({ user: { role: "customer" } });
    renderWithRouter(["admin"]);
    expect(screen.getByText("Home Page")).toBeInTheDocument();
  });

  it("renders children when user role is allowed", () => {
    useAuth.mockReturnValue({ user: { role: "ADMIN" } });
    renderWithRouter(["admin"]);
    expect(screen.getByText("Secret Content")).toBeInTheDocument();
  });
});
