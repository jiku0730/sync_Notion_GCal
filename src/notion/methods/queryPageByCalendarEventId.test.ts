import { describe, expect, it, vi } from "vitest";
import { queryPageByCalendarEventId } from "./queryPageByCalendarEventId.js";

const mockFetch = vi.fn();
vi.stubGlobal("UrlFetchApp", { fetch: mockFetch });

const makeResponse = (results: unknown[]) => ({
    getContentText: () => JSON.stringify({ results }),
});

describe("queryPageByCalendarEventId", () => {
    it("ページが存在する場合はNotionPageを返す", () => {
        mockFetch.mockReturnValue(
            makeResponse([
                {
                    id: "page-id-001",
                    properties: {
                        Name: { title: [{ plain_text: "テストイベント" }] },
                        StartTime: { date: { start: "2026-03-10T10:00:00.000Z" } },
                        EndTime: { date: { start: "2026-03-10T11:00:00.000Z" } },
                        CalendarEventId: { rich_text: [{ plain_text: "event-123" }] },
                    },
                },
            ]),
        );

        const result = queryPageByCalendarEventId("token", "db-id", "event-123");

        expect(result).not.toBeNull();
        expect(result?.pageId).toBe("page-id-001");
        expect(result?.title).toBe("テストイベント");
        expect(result?.calendarEventId).toBe("event-123");
    });

    it("ページが存在しない場合はnullを返す", () => {
        mockFetch.mockReturnValue(makeResponse([]));

        const result = queryPageByCalendarEventId("token", "db-id", "not-exist");

        expect(result).toBeNull();
    });
});
