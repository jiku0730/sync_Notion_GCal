import { createNotionClient } from "./notion/NotionClient";

export const App = () => {
    const notionClient = createNotionClient();

    notionClient.createPage({
        title: "テストイベント",
        startTime: new Date("2026-03-10T10:00:00"),
        endTime: new Date("2026-03-10T11:00:00"),
        calendarEventId: "test-event-id-001",
    });
};
