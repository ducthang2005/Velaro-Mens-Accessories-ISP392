import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import {
    SystemSettingsProvider,
    useSystemSettings,
    DEFAULT_PUBLIC_SETTINGS,
} from "./SystemSettingsContext";
import adminService from "../services/adminService";

vi.mock("../services/adminService", () => ({
    default: {
        getPublicSettings: vi.fn(),
    },
}));

function TestConsumer() {
    const { settings, loaded, refreshPublicSettings } = useSystemSettings();
    return (
        <div>
            <span data-testid="loaded">{String(loaded)}</span>
            <span data-testid="maintenance">{String(settings.maintenanceEnabled)}</span>
            <span data-testid="cod">{String(settings.codEnabled)}</span>
            <span data-testid="aiChatbox">{String(settings.aiChatboxEnabled)}</span>
            <button
                type="button"
                onClick={() => void refreshPublicSettings({ force: true })}
            >
                Refresh
            </button>
        </div>
    );
}

describe("SystemSettingsContext", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("deduplicates concurrent focus, visibilitychange, and manual refresh calls while pending", async () => {
        let resolveRequest;
        adminService.getPublicSettings.mockImplementation(
            () =>
                new Promise((resolve) => {
                    resolveRequest = resolve;
                })
        );

        render(
            <SystemSettingsProvider>
                <TestConsumer />
            </SystemSettingsProvider>
        );

        await waitFor(() => {
            expect(adminService.getPublicSettings).toHaveBeenCalledTimes(1);
        });

        window.dispatchEvent(new Event("focus"));
        window.dispatchEvent(new Event("focus"));
        Object.defineProperty(document, "visibilityState", {
            configurable: true,
            value: "visible",
        });
        document.dispatchEvent(new Event("visibilitychange"));
        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

        expect(adminService.getPublicSettings).toHaveBeenCalledTimes(1);

        resolveRequest({ maintenanceEnabled: true, codEnabled: false });

        await waitFor(() => {
            expect(screen.getByTestId("loaded")).toHaveTextContent("true");
            expect(screen.getByTestId("maintenance")).toHaveTextContent("true");
            expect(screen.getByTestId("cod")).toHaveTextContent("false");
        });
    });

    it("fails open on error and clears in-flight lock for subsequent retry", async () => {
        adminService.getPublicSettings
            .mockRejectedValueOnce(new Error("Network Error"))
            .mockResolvedValueOnce({ aiChatboxEnabled: false });

        render(
            <SystemSettingsProvider>
                <TestConsumer />
            </SystemSettingsProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId("loaded")).toHaveTextContent("true");
            expect(screen.getByTestId("aiChatbox")).toHaveTextContent(
                String(DEFAULT_PUBLIC_SETTINGS.aiChatboxEnabled)
            );
        });

        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));

        await waitFor(() => {
            expect(screen.getByTestId("aiChatbox")).toHaveTextContent("false");
        });

        expect(adminService.getPublicSettings).toHaveBeenCalledTimes(2);
    });
});
