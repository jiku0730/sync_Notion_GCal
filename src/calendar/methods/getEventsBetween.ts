export const getEventsBetween = (
    calendar: GoogleAppsScript.Calendar.Calendar,
    start: Date,
    end: Date,
): GoogleAppsScript.Calendar.CalendarEvent[] => {
    return calendar.getEvents(start, end);
};
