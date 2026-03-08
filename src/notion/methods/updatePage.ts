import type { UpdatePageParams } from "../types/INotionClient.js";

export const updatePage = (
    token: string,
    pageId: string,
    { title, startTime, endTime }: UpdatePageParams,
): void => {
    const response = UrlFetchApp.fetch(`https://api.notion.com/v1/pages/${pageId}`, {
        method: "patch",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
        },
        payload: JSON.stringify({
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
            },
        }),
    });

    console.log("Notionページ更新:", response.getResponseCode());
};
