import type { ICalendarClient } from "../../calendar/types/ICalendarClient.js";
import type { INotionClient } from "../../notion/types/INotionClient.js";

const SYNC_RANGE_DAYS = 30;
const LAST_SYNC_TIME_KEY = "LAST_SYNC_TIME";

export const syncCalendarToNotion = (
    calendarClient: ICalendarClient,
    notionClient: INotionClient,
): void => {
    const props = PropertiesService.getScriptProperties();
    const now = new Date();

    const lastSyncTimeStr = props.getProperty(LAST_SYNC_TIME_KEY);
    const lastSyncTime = lastSyncTimeStr !== null ? new Date(lastSyncTimeStr) : new Date(0);

    // 同期対象の期間（過去〜30日後）でイベントを取得
    const rangeStart = new Date(now.getTime() - SYNC_RANGE_DAYS * 24 * 60 * 60 * 1000);
    const rangeEnd = new Date(now.getTime() + SYNC_RANGE_DAYS * 24 * 60 * 60 * 1000);
    const events = calendarClient.getEventsBetween(rangeStart, rangeEnd);

    // getLastUpdated() > lastSyncTime のイベントだけに絞る
    const updatedEvents = events.filter((event) => event.getLastUpdated() > lastSyncTime);

    console.log(`変更イベント数: ${updatedEvents.length}`);

    for (const event of updatedEvents) {
        const calendarEventId = event.getId();
        const existingPage = notionClient.queryPageByCalendarEventId(calendarEventId);

        if (existingPage === null) {
            notionClient.createPage({
                title: event.getTitle(),
                startTime: event.getStartTime(),
                endTime: event.getEndTime(),
                calendarEventId,
            });
            console.log(`作成: ${event.getTitle()}`);
        } else {
            notionClient.updatePage(existingPage.pageId, {
                title: event.getTitle(),
                startTime: event.getStartTime(),
                endTime: event.getEndTime(),
            });
            console.log(`更新: ${event.getTitle()}`);
        }
    }

    // 削除検知: CalendarにないNotionページをアーカイブ
    const calendarEventIds = new Set(events.map((event) => event.getId()));
    const notionPages = notionClient.getAllPages();
    const deletedPages = notionPages.filter((page) => !calendarEventIds.has(page.calendarEventId));

    console.log(`削除イベント数: ${deletedPages.length}`);

    for (const page of deletedPages) {
        notionClient.archivePage(page.pageId);
        console.log(`アーカイブ: ${page.title}`);
    }

    props.setProperty(LAST_SYNC_TIME_KEY, now.toISOString());
};
