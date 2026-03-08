import { App } from "./App.js";
import { createCalendarClient } from "./calendar/CalendarClient.js";
import { createNotionClient } from "./notion/NotionClient.js";
import { initDatabase } from "./notion/methods/initDatabase.js";
import { createSyncService } from "./sync/SyncService.js";

interface Global {
    App: typeof App;
    InitDatabase: () => void;
    Sync: () => void;
    SetupTrigger: () => void;
}
declare const global: Global;

// entry points
global.App = App;

global.InitDatabase = () => {
    const props = PropertiesService.getScriptProperties();
    const token = props.getProperty("NOTION_API_TOKEN");
    const parentPageId = props.getProperty("NOTION_PARENT_PAGE_ID");

    if (token === null) throw new Error("NOTION_API_TOKEN が設定されていません");
    if (parentPageId === null) throw new Error("NOTION_PARENT_PAGE_ID が設定されていません");

    initDatabase(token, parentPageId);
};

global.Sync = () => {
    const syncService = createSyncService(createCalendarClient(), createNotionClient());
    syncService.syncCalendarToNotion();
};

global.SetupTrigger = () => {
    // 既存のSyncトリガーを削除してから再作成する
    const triggers = ScriptApp.getProjectTriggers();
    for (const trigger of triggers) {
        if (trigger.getHandlerFunction() === "Sync") {
            ScriptApp.deleteTrigger(trigger);
        }
    }

    ScriptApp.newTrigger("Sync").timeBased().everyMinutes(5).create();
    console.log("Syncトリガーを5分間隔で設定しました");
};
