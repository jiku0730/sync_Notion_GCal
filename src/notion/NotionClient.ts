import type { INotionClient } from "./types/INotionClient.js";
import { createPage } from "./methods/createPage.js";
import { initDatabase } from "./methods/initDatabase.js";

export const createNotionClient = (): INotionClient => {
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty("NOTION_API_TOKEN");
    const parentPageId = props.getProperty("NOTION_PARENT_PAGE_ID");

    if (token === null || parentPageId === null) {
        throw new Error("NOTION_API_TOKEN または NOTION_PARENT_PAGE_ID が設定されていません");
    }

    return {
        initDatabase: () => initDatabase(token, parentPageId),
        createPage: (params) => {
            const databaseId = props.getProperty("NOTION_DATABASE_ID");
            if (databaseId === null) {
                throw new Error(
                    "NOTION_DATABASE_ID が設定されていません。先に InitDatabase を実行してください",
                );
            }
            return createPage(token, databaseId, params);
        },
    };
};
