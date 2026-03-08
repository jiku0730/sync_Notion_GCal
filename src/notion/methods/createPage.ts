import type { CreatePageParams } from "../types/INotionClient.js";

export const createPage = (
    token: string,
    databaseId: string,
    { title, startTime, endTime, calendarEventId }: CreatePageParams,
): void => {
    const payload = {
        parent: { database_id: databaseId },
        properties: {
            Name: {
                title: [{ text: { content: title } }],
            },
            StartTime: {
                date: { start: startTime.toISOString() },
            },
            EndTime: {
                date: { start: endTime.toISOString() },
            },
            CalendarEventId: {
                rich_text: [{ text: { content: calendarEventId } }],
            },
        },
    };

    const response = UrlFetchApp.fetch("https://api.notion.com/v1/pages", {
        method: "post",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
        },
        payload: JSON.stringify(payload),
    });

    console.log("Notionページ作成:", response.getResponseCode());
};
