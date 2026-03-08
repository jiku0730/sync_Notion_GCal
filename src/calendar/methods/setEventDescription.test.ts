import { describe, expect, it, vi } from "vitest";
import { setEventDescription } from "./setEventDescription.js";

describe("setEventDescription", () => {
    it("イベントのsetDescriptionを呼ぶ", () => {
        const mockSetDescription = vi.fn();
        const event = {
            setDescription: mockSetDescription,
        } as unknown as GoogleAppsScript.Calendar.CalendarEvent;

        setEventDescription(event, "https://www.notion.so/abc123");

        expect(mockSetDescription).toHaveBeenCalledWith("https://www.notion.so/abc123");
    });
});
