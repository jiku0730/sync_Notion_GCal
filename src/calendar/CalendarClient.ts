import type { ICalendarClient } from "./types/ICalendarClient.js";
import { createEvent } from "./methods/createEvent.js";
import { getEventsBetween } from "./methods/getEventsBetween.js";
import { getUpcomingEvents } from "./methods/getUpcomingEvents.js";
import { setEventDescription } from "./methods/setEventDescription.js";

export const createCalendarClient = (): ICalendarClient => {
    const calendar = CalendarApp.getDefaultCalendar();

    return {
        getUpcomingEvents: (days) => getUpcomingEvents(calendar, days),
        createEvent: (params) => createEvent(calendar, params),
        getEventsBetween: (start, end) => getEventsBetween(calendar, start, end),
        setEventDescription: (event, description) => setEventDescription(event, description),
    };
};
