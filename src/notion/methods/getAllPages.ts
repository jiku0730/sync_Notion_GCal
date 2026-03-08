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
    has_more: boolean;
    next_cursor: string | null;
}

export const getAllPages = (token: string, databaseId: string): NotionPage[] => {
    const pages: NotionPage[] = [];
    let cursor: string | null = null;

    do {
        const payload: Record<string, unknown> = {};
        if (cursor !== null) {
            payload["start_cursor"] = cursor;
        }

        const response = UrlFetchApp.fetch(
            `https://api.notion.com/v1/databases/${databaseId}/query`,
            {
                method: "post",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                    "Notion-Version": "2022-06-28",
                },
                payload: JSON.stringify(payload),
            },
        );

        const data = JSON.parse(response.getContentText()) as NotionQueryResponse;

        for (const page of data.results) {
            pages.push({
                pageId: page.id,
                title: page.properties.Name.title[0]?.plain_text ?? "",
                startTime: new Date(page.properties.StartTime.date?.start ?? ""),
                endTime: new Date(page.properties.EndTime.date?.start ?? ""),
                calendarEventId: page.properties.CalendarEventId.rich_text[0]?.plain_text ?? "",
            });
        }

        cursor = data.has_more ? data.next_cursor : null;
    } while (cursor !== null);

    return pages;
};
