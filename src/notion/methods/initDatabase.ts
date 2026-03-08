export const initDatabase = (token: string, parentPageId: string): string => {
    const payload = {
        parent: { type: "page_id", page_id: parentPageId },
        title: [{ text: { content: "Google Calendar Sync" } }],
        properties: {
            Name: { title: {} },
            StartTime: { date: {} },
            EndTime: { date: {} },
            CalendarEventId: { rich_text: {} },
        },
    };

    const response = UrlFetchApp.fetch("https://api.notion.com/v1/databases", {
        method: "post",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
        },
        payload: JSON.stringify(payload),
    });

    const data = JSON.parse(response.getContentText()) as { id: string };
    const databaseId = data.id;

    PropertiesService.getScriptProperties().setProperty("NOTION_DATABASE_ID", databaseId);
    console.log("データベースを作成しました。ID:", databaseId);

    return databaseId;
};
