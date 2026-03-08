export interface CreateEventParams {
    title: string;
    startTime: Date;
    endTime: Date;
    description?: string;
}

export interface ICalendarClient {
    getUpcomingEvents(days: number): GoogleAppsScript.Calendar.CalendarEvent[];
    createEvent(params: CreateEventParams): GoogleAppsScript.Calendar.CalendarEvent;
    getEventsBetween(start: Date, end: Date): GoogleAppsScript.Calendar.CalendarEvent[];
    setEventDescription(event: GoogleAppsScript.Calendar.CalendarEvent, description: string): void;
}
