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

    // NotionのページをすべてMapに展開（API呼び出しを1回に抑える）
    const notionPages = notionClient.getAllPages();
    const notionPageMap = new Map(notionPages.map((page) => [page.calendarEventId, page]));

    // getLastUpdated() > lastSyncTime のイベントだけに絞る
    const updatedEvents = events.filter((event) => event.getLastUpdated() > lastSyncTime);

    console.log(`変更イベント数: ${updatedEvents.length}`);

    for (const event of updatedEvents) {
        const calendarEventId = event.getId();
        const existingPage = notionPageMap.get(calendarEventId) ?? null;

        let notionPageUrl: string;

        if (existingPage === null) {
            notionPageUrl = notionClient.createPage({
                title: event.getTitle(),
                startTime: event.getStartTime(),
                endTime: event.getEndTime(),
                calendarEventId,
            });
            console.log(`作成: ${event.getTitle()} → ${notionPageUrl}`);
        } else {
            notionClient.updatePage(existingPage.pageId, {
                title: event.getTitle(),
                startTime: event.getStartTime(),
                endTime: event.getEndTime(),
            });
            notionPageUrl = `https://www.notion.so/${existingPage.pageId.replace(/-/g, "")}`;
            console.log(`更新: ${event.getTitle()} → ${notionPageUrl}`);
        }

        // DescriptionがすでにNotionURLと一致している場合はスキップ（不要なカレンダー更新を防ぐ）
        if (event.getDescription() !== notionPageUrl) {
            calendarClient.setEventDescription(event, notionPageUrl);
        }
    }

    // 削除検知: CalendarにないNotionページをアーカイブ
    const calendarEventIds = new Set(events.map((event) => event.getId()));
    const deletedPages = notionPages.filter((page) => !calendarEventIds.has(page.calendarEventId));

    console.log(`削除イベント数: ${deletedPages.length}`);

    for (const page of deletedPages) {
        notionClient.archivePage(page.pageId);
        console.log(`アーカイブ: ${page.title}`);
    }

    props.setProperty(LAST_SYNC_TIME_KEY, now.toISOString());
};
