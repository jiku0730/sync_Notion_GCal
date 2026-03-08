import { describe, expect, it, vi } from "vitest";
import { updatePage } from "./updatePage.js";

const mockFetch = vi.fn();
vi.stubGlobal("UrlFetchApp", { fetch: mockFetch });

describe("updatePage", () => {
    it("正しいエンドポイントとpayloadでAPIを呼ぶ", () => {
        mockFetch.mockReturnValue({ getResponseCode: () => 200 });

        const start = new Date("2026-03-10T10:00:00.000Z");
        const end = new Date("2026-03-10T11:00:00.000Z");

        updatePage("token-123", "page-456", {
            title: "更新イベント",
            startTime: start,
            endTime: end,
        });

        expect(mockFetch).toHaveBeenCalledWith(
            "https://api.notion.com/v1/pages/page-456",
            expect.objectContaining({
                method: "patch",
                headers: expect.objectContaining({
                    Authorization: "Bearer token-123",
                }),
                payload: JSON.stringify({
                    properties: {
                        Name: { title: [{ text: { content: "更新イベント" } }] },
                        StartTime: { date: { start: start.toISOString() } },
                        EndTime: { date: { start: end.toISOString() } },
                    },
                }),
            }),
        );
    });
});
