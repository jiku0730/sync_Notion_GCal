import type { CreateEventParams } from "../types/ICalendarClient.js";

export const createEvent = (
    calendar: GoogleAppsScript.Calendar.Calendar,
    { title, startTime, endTime, description }: CreateEventParams,
): GoogleAppsScript.Calendar.CalendarEvent => {
    const event = calendar.createEvent(title, startTime, endTime);
    if (description !== undefined) {
        event.setDescription(description);
    }
    return event;
};
