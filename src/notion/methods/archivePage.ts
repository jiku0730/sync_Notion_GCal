export const archivePage = (token: string, pageId: string): void => {
    const response = UrlFetchApp.fetch(`https://api.notion.com/v1/pages/${pageId}`, {
        method: "patch",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            "Notion-Version": "2022-06-28",
        },
        payload: JSON.stringify({ archived: true }),
    });

    console.log("Notionページアーカイブ:", response.getResponseCode());
};
