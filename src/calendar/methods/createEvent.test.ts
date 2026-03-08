import { describe, expect, it, vi } from "vitest";
import { createEvent } from "./createEvent.js";

describe("createEvent", () => {
    it("タイトル・開始・終了時刻でイベントを作成する", () => {
        const mockEvent = {
            setDescription: vi.fn(),
        } as unknown as GoogleAppsScript.Calendar.CalendarEvent;

        const mockCalendar = {
            createEvent: vi.fn().mockReturnValue(mockEvent),
        } as unknown as GoogleAppsScript.Calendar.Calendar;

        const start = new Date("2026-03-10T10:00:00");
        const end = new Date("2026-03-10T11:00:00");

        createEvent(mockCalendar, { title: "テスト", startTime: start, endTime: end });

        expect(mockCalendar.createEvent).toHaveBeenCalledWith("テスト", start, end);
        expect(mockEvent.setDescription).not.toHaveBeenCalled();
    });

    it("descriptionがある場合はsetDescriptionを呼ぶ", () => {
        const mockEvent = {
            setDescription: vi.fn(),
        } as unknown as GoogleAppsScript.Calendar.CalendarEvent;

        const mockCalendar = {
            createEvent: vi.fn().mockReturnValue(mockEvent),
        } as unknown as GoogleAppsScript.Calendar.Calendar;

        const start = new Date("2026-03-10T10:00:00");
        const end = new Date("2026-03-10T11:00:00");

        createEvent(mockCalendar, {
            title: "テスト",
            startTime: start,
            endTime: end,
            description: "説明",
        });

        expect(mockEvent.setDescription).toHaveBeenCalledWith("説明");
    });
});
