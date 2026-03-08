export const setEventDescription = (
    event: GoogleAppsScript.Calendar.CalendarEvent,
    description: string,
): void => {
    event.setDescription(description);
};
