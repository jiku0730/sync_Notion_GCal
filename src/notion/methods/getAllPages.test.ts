import { beforeEach, describe, expect, it, vi } from "vitest";
import { getAllPages } from "./getAllPages.js";

const mockFetch = vi.fn();
vi.stubGlobal("UrlFetchApp", { fetch: mockFetch });

beforeEach(() => {
    vi.clearAllMocks();
});

const makePage = (id: string, calendarEventId: string) => ({
    id,
    properties: {
        Name: { title: [{ plain_text: "テスト" }] },
        StartTime: { date: { start: "2026-03-10T10:00:00.000Z" } },
        EndTime: { date: { start: "2026-03-10T11:00:00.000Z" } },
        CalendarEventId: { rich_text: [{ plain_text: calendarEventId }] },
    },
});

describe("getAllPages", () => {
    it("全ページを返す", () => {
        mockFetch.mockReturnValueOnce({
            getContentText: () =>
                JSON.stringify({
                    results: [makePage("page-1", "event-1"), makePage("page-2", "event-2")],
                    has_more: false,
                    next_cursor: null,
                }),
        });

        const result = getAllPages("token", "db-id");

        expect(result).toHaveLength(2);
        expect(result[0]?.pageId).toBe("page-1");
        expect(result[1]?.calendarEventId).toBe("event-2");
    });

    it("ページネーションがある場合は全件取得する", () => {
        mockFetch
            .mockReturnValueOnce({
                getContentText: () =>
                    JSON.stringify({
                        results: [makePage("page-1", "event-1")],
                        has_more: true,
                        next_cursor: "cursor-abc",
                    }),
            })
            .mockReturnValueOnce({
                getContentText: () =>
                    JSON.stringify({
                        results: [makePage("page-2", "event-2")],
                        has_more: false,
                        next_cursor: null,
                    }),
            });

        const result = getAllPages("token", "db-id");

        expect(result).toHaveLength(2);
        expect(mockFetch).toHaveBeenCalledTimes(2);
    });
});
