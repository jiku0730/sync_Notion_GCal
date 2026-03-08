import type { INotionClient } from "./types/INotionClient.js";
import { archivePage } from "./methods/archivePage.js";
import { createPage } from "./methods/createPage.js";
import { getAllPages } from "./methods/getAllPages.js";
import { initDatabase } from "./methods/initDatabase.js";
import { queryPageByCalendarEventId } from "./methods/queryPageByCalendarEventId.js";
import { updatePage } from "./methods/updatePage.js";

export const createNotionClient = (): INotionClient => {
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty("NOTION_API_TOKEN");
    const databaseId = props.getProperty("NOTION_DATABASE_ID");
    const parentPageId = props.getProperty("NOTION_PARENT_PAGE_ID");

    if (token === null) {
        throw new Error("NOTION_API_TOKEN が設定されていません");
    }
    if (parentPageId === null) {
        throw new Error("NOTION_PARENT_PAGE_ID が設定されていません");
    }
    if (databaseId === null) {
        throw new Error(
            "NOTION_DATABASE_ID が設定されていません。先に InitDatabase を実行してください",
        );
    }

    return {
        initDatabase: () => initDatabase(token, parentPageId),
        createPage: (params) => createPage(token, databaseId, params),
        queryPageByCalendarEventId: (calendarEventId) =>
            queryPageByCalendarEventId(token, databaseId, calendarEventId),
        updatePage: (pageId, params) => updatePage(token, pageId, params),
        getAllPages: () => getAllPages(token, databaseId),
        archivePage: (pageId) => archivePage(token, pageId),
    };
};
