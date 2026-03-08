export interface NotionPage {
    pageId: string;
    title: string;
    startTime: Date;
    endTime: Date;
    calendarEventId: string;
}

export interface CreatePageParams {
    title: string;
    startTime: Date;
    endTime: Date;
    calendarEventId: string;
}

export interface UpdatePageParams {
    title: string;
    startTime: Date;
    endTime: Date;
}

export interface INotionClient {
    initDatabase(): string;
    createPage(params: CreatePageParams): string;
    queryPageByCalendarEventId(calendarEventId: string): NotionPage | null;
    updatePage(pageId: string, params: UpdatePageParams): void;
    getAllPages(): NotionPage[];
    archivePage(pageId: string): void;
}
