export interface CreatePageParams {
    title: string;
    startTime: Date;
    endTime: Date;
    calendarEventId: string;
}

export interface INotionClient {
    initDatabase(): string;
    createPage(params: CreatePageParams): void;
}
