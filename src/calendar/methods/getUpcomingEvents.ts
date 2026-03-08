export const getUpcomingEvents = (
    calendar: GoogleAppsScript.Calendar.Calendar,
    days: number,
): GoogleAppsScript.Calendar.CalendarEvent[] => {
    const now = new Date();
    const end = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return calendar.getEvents(now, end);
};
