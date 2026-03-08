import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ICalendarClient } from "../../calendar/types/ICalendarClient.js";
import type { INotionClient } from "../../notion/types/INotionClient.js";
import { syncCalendarToNotion } from "./syncCalendarToNotion.js";

const mockSetProperty = vi.fn();
const mockGetProperty = vi.fn();

vi.stubGlobal("PropertiesService", {
    getScriptProperties: () => ({
        getProperty: mockGetProperty,
        setProperty: mockSetProperty,
    }),
});

const makeEvent = (
    id: string,
    title: string,
    lastUpdated: Date,
): GoogleAppsScript.Calendar.CalendarEvent =>
    ({
        getId: () => id,
        getTitle: () => title,
        getStartTime: () => new Date("2026-03-10T10:00:00"),
        getEndTime: () => new Date("2026-03-10T11:00:00"),
        getLastUpdated: () => lastUpdated,
    }) as unknown as GoogleAppsScript.Calendar.CalendarEvent;

describe("syncCalendarToNotion", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("LAST_SYNC_TIME以降に更新されたイベントのみ処理する", () => {
        const lastSync = new Date("2026-03-10T09:00:00");
        mockGetProperty.mockReturnValue(lastSync.toISOString());

        const oldEvent = makeEvent("old-id", "古いイベント", new Date("2026-03-10T08:00:00"));
        const newEvent = makeEvent("new-id", "新しいイベント", new Date("2026-03-10T10:00:00"));

        const calendarClient = {
            getEventsBetween: vi.fn().mockReturnValue([oldEvent, newEvent]),
        } as unknown as ICalendarClient;

        const notionClient = {
            queryPageByCalendarEventId: vi.fn().mockReturnValue(null),
            createPage: vi.fn(),
            updatePage: vi.fn(),
            getAllPages: vi.fn().mockReturnValue([]),
            archivePage: vi.fn(),
        } as unknown as INotionClient;

        syncCalendarToNotion(calendarClient, notionClient);

        expect(notionClient.createPage).toHaveBeenCalledTimes(1);
        expect(notionClient.createPage).toHaveBeenCalledWith(
            expect.objectContaining({ title: "新しいイベント" }),
        );
    });

    it("Notionに存在しないイベントはcreatePageを呼ぶ", () => {
        mockGetProperty.mockReturnValue(null);

        const event = makeEvent("event-id", "新規イベント", new Date("2026-03-10T10:00:00"));

        const calendarClient = {
            getEventsBetween: vi.fn().mockReturnValue([event]),
        } as unknown as ICalendarClient;

        const notionClient = {
            queryPageByCalendarEventId: vi.fn().mockReturnValue(null),
            createPage: vi.fn(),
            updatePage: vi.fn(),
            getAllPages: vi.fn().mockReturnValue([]),
            archivePage: vi.fn(),
        } as unknown as INotionClient;

        syncCalendarToNotion(calendarClient, notionClient);

        expect(notionClient.createPage).toHaveBeenCalledTimes(1);
        expect(notionClient.updatePage).not.toHaveBeenCalled();
    });

    it("Notionに既存ページがある場合はupdatePageを呼ぶ", () => {
        mockGetProperty.mockReturnValue(null);

        const event = makeEvent("event-id", "更新イベント", new Date("2026-03-10T10:00:00"));

        const calendarClient = {
            getEventsBetween: vi.fn().mockReturnValue([event]),
        } as unknown as ICalendarClient;

        const notionClient = {
            queryPageByCalendarEventId: vi.fn().mockReturnValue({ pageId: "page-001" }),
            createPage: vi.fn(),
            updatePage: vi.fn(),
            getAllPages: vi.fn().mockReturnValue([]),
            archivePage: vi.fn(),
        } as unknown as INotionClient;

        syncCalendarToNotion(calendarClient, notionClient);

        expect(notionClient.updatePage).toHaveBeenCalledWith(
            "page-001",
            expect.objectContaining({ title: "更新イベント" }),
        );
        expect(notionClient.createPage).not.toHaveBeenCalled();
    });

    it("同期後にLAST_SYNC_TIMEを更新する", () => {
        mockGetProperty.mockReturnValue(null);

        const calendarClient = {
            getEventsBetween: vi.fn().mockReturnValue([]),
        } as unknown as ICalendarClient;

        const notionClient = {
            queryPageByCalendarEventId: vi.fn(),
            createPage: vi.fn(),
            updatePage: vi.fn(),
            getAllPages: vi.fn().mockReturnValue([]),
            archivePage: vi.fn(),
        } as unknown as INotionClient;

        syncCalendarToNotion(calendarClient, notionClient);

        expect(mockSetProperty).toHaveBeenCalledWith("LAST_SYNC_TIME", expect.any(String));
    });

    it("カレンダーに存在しないNotionページをアーカイブする", () => {
        mockGetProperty.mockReturnValue(null);

        const event = makeEvent("event-id", "残るイベント", new Date("2026-03-10T10:00:00"));

        const calendarClient = {
            getEventsBetween: vi.fn().mockReturnValue([event]),
        } as unknown as ICalendarClient;

        const notionClient = {
            queryPageByCalendarEventId: vi.fn().mockReturnValue(null),
            createPage: vi.fn(),
            updatePage: vi.fn(),
            getAllPages: vi.fn().mockReturnValue([
                {
                    pageId: "page-alive",
                    title: "残るイベント",
                    startTime: new Date(),
                    endTime: new Date(),
                    calendarEventId: "event-id",
                },
                {
                    pageId: "page-deleted",
                    title: "削除されたイベント",
                    startTime: new Date(),
                    endTime: new Date(),
                    calendarEventId: "deleted-event-id",
                },
            ]),
            archivePage: vi.fn(),
        } as unknown as INotionClient;

        syncCalendarToNotion(calendarClient, notionClient);

        expect(notionClient.archivePage).toHaveBeenCalledTimes(1);
        expect(notionClient.archivePage).toHaveBeenCalledWith("page-deleted");
    });

    it("削除されたイベントがない場合はarchivePageを呼ばない", () => {
        mockGetProperty.mockReturnValue(null);

        const event = makeEvent("event-id", "イベント", new Date("2026-03-10T10:00:00"));

        const calendarClient = {
            getEventsBetween: vi.fn().mockReturnValue([event]),
        } as unknown as ICalendarClient;

        const notionClient = {
            queryPageByCalendarEventId: vi.fn().mockReturnValue(null),
            createPage: vi.fn(),
            updatePage: vi.fn(),
            getAllPages: vi.fn().mockReturnValue([
                {
                    pageId: "page-alive",
                    title: "イベント",
                    startTime: new Date(),
                    endTime: new Date(),
                    calendarEventId: "event-id",
                },
            ]),
            archivePage: vi.fn(),
        } as unknown as INotionClient;

        syncCalendarToNotion(calendarClient, notionClient);

        expect(notionClient.archivePage).not.toHaveBeenCalled();
    });
});
