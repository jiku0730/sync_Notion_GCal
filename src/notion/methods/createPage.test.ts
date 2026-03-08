import { describe, expect, it, vi } from "vitest";
import { createPage } from "./createPage.js";

const mockFetch = vi.fn();
vi.stubGlobal("UrlFetchApp", { fetch: mockFetch });

describe("createPage", () => {
    it("正しいpayloadでNotionAPIを呼ぶ", () => {
        mockFetch.mockReturnValue({
            getResponseCode: () => 200,
            getContentText: () => JSON.stringify({ id: "abc-123-def" }),
        });

        const start = new Date("2026-03-10T10:00:00.000Z");
        const end = new Date("2026-03-10T11:00:00.000Z");

        const result = createPage("token-123", "db-456", {
            title: "テストイベント",
            startTime: start,
            endTime: end,
            calendarEventId: "event-789",
        });

        expect(result).toBe("https://www.notion.so/abc123def");
        expect(mockFetch).toHaveBeenCalledWith(
            "https://api.notion.com/v1/pages",
            expect.objectContaining({
                method: "post",
                headers: expect.objectContaining({
                    Authorization: "Bearer token-123",
                }),
                payload: JSON.stringify({
                    parent: { database_id: "db-456" },
                    properties: {
                        Name: { title: [{ text: { content: "テストイベント" } }] },
                        StartTime: { date: { start: start.toISOString() } },
                        EndTime: { date: { start: end.toISOString() } },
                        CalendarEventId: { rich_text: [{ text: { content: "event-789" } }] },
                    },
                }),
            }),
        );
    });
});
