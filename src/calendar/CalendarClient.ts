import type { ICalendarClient } from "./ICalendarClient.js";
import { createEvent } from "./createEvent.js";
import { getEventsBetween } from "./getEventsBetween.js";
import { getUpcomingEvents } from "./getUpcomingEvents.js";

export const createCalendarClient = (): ICalendarClient => {
    const calendar = CalendarApp.getDefaultCalendar();

    return {
        getUpcomingEvents: (days) => getUpcomingEvents(calendar, days),
        createEvent: (params) => createEvent(calendar, params),
        getEventsBetween: (start, end) => getEventsBetween(calendar, start, end),
    };
};
