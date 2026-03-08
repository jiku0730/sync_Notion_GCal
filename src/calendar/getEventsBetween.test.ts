import { describe, expect, it, vi } from "vitest";
import { getEventsBetween } from "./getEventsBetween.js";

const mockEvent = (title: string, start: Date, end: Date) =>
    ({
        getTitle: () => title,
        getStartTime: () => start,
        getEndTime: () => end,
    }) as unknown as GoogleAppsScript.Calendar.CalendarEvent;

describe("getEventsBetween", () => {
    it("指定期間のイベントを返す", () => {
        const start = new Date("2026-03-10T00:00:00");
        const end = new Date("2026-03-11T00:00:00");
        const events = [mockEvent("テスト", start, end)];

        const mockCalendar = {
            getEvents: vi.fn().mockReturnValue(events),
        } as unknown as GoogleAppsScript.Calendar.Calendar;

        const result = getEventsBetween(mockCalendar, start, end);

        expect(mockCalendar.getEvents).toHaveBeenCalledWith(start, end);
        expect(result).toHaveLength(1);
        expect(result[0]?.getTitle()).toBe("テスト");
    });

    it("イベントがない場合は空配列を返す", () => {
        const start = new Date("2026-03-10T00:00:00");
        const end = new Date("2026-03-11T00:00:00");

        const mockCalendar = {
            getEvents: vi.fn().mockReturnValue([]),
        } as unknown as GoogleAppsScript.Calendar.Calendar;

        const result = getEventsBetween(mockCalendar, start, end);

        expect(result).toHaveLength(0);
    });
});
