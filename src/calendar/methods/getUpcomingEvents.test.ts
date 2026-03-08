import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getUpcomingEvents } from "./getUpcomingEvents.js";

describe("getUpcomingEvents", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-03-10T00:00:00"));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("指定日数分の期間でイベントを取得する", () => {
        const mockCalendar = {
            getEvents: vi.fn().mockReturnValue([]),
        } as unknown as GoogleAppsScript.Calendar.Calendar;

        getUpcomingEvents(mockCalendar, 7);

        const expectedStart = new Date("2026-03-10T00:00:00");
        const expectedEnd = new Date("2026-03-17T00:00:00");
        expect(mockCalendar.getEvents).toHaveBeenCalledWith(expectedStart, expectedEnd);
    });

    it("取得したイベントをそのまま返す", () => {
        const mockEvents = [
            { getTitle: () => "イベントA" },
            { getTitle: () => "イベントB" },
        ] as unknown as GoogleAppsScript.Calendar.CalendarEvent[];

        const mockCalendar = {
            getEvents: vi.fn().mockReturnValue(mockEvents),
        } as unknown as GoogleAppsScript.Calendar.Calendar;

        const result = getUpcomingEvents(mockCalendar, 7);

        expect(result).toHaveLength(2);
        expect(result[0]?.getTitle()).toBe("イベントA");
    });
});
