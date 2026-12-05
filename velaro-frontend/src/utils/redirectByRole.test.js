import { describe, it, expect, vi } from "vitest";
import { redirectByRole } from "./redirectByRole";
import { ROUTES } from "../constants/routes";

describe("redirectByRole", () => {
  it("navigates each role to its expected destination", () => {
    const navigate = vi.fn();

    redirectByRole("admin", navigate);
    expect(navigate).toHaveBeenCalledWith("/admin/accounts");

    redirectByRole("manager", navigate);
    expect(navigate).toHaveBeenCalledWith(ROUTES.MANAGER_DASHBOARD);

    redirectByRole("staff", navigate);
    expect(navigate).toHaveBeenCalledWith(ROUTES.STAFF_DASHBOARD);

    redirectByRole("customer", navigate);
    expect(navigate).toHaveBeenCalledWith(ROUTES.HOME);

    redirectByRole("unknown", navigate);
    expect(navigate).toHaveBeenLastCalledWith(ROUTES.HOME);
  });
});
