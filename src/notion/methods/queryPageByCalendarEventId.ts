import type { NotionPage } from "../types/INotionClient.js";

interface NotionQueryResponse {
    results: {
        id: string;
        properties: {
            Name: { title: { plain_text: string }[] };
            StartTime: { date: { start: string } | null };
            EndTime: { date: { start: string } | null };
            CalendarEventId: { rich_text: { plain_text: string }[] };
        };
    }[];
}

export const queryPageByCalendarEventId = (
    token: string,
    databaseId: string,
    calendarEventId: string,
): NotionPage | null => {
    const response = UrlFetchApp.fetch(`https://api.notion.com/v1/databases/${databaseId}/query`, {
        method: "post",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
        },
        payload: JSON.stringify({
            filter: {
                property: "CalendarEventId",
                rich_text: { equals: calendarEventId },
            },
        }),
    });

    const data = JSON.parse(response.getContentText()) as NotionQueryResponse;
    const page = data.results[0];

    if (page === undefined) return null;

    return {
        pageId: page.id,
        title: page.properties.Name.title[0]?.plain_text ?? "",
        startTime: new Date(page.properties.StartTime.date?.start ?? ""),
        endTime: new Date(page.properties.EndTime.date?.start ?? ""),
        calendarEventId: page.properties.CalendarEventId.rich_text[0]?.plain_text ?? "",
    };
};
