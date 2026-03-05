import { createCalendarClient } from "./calendar/CalendarClient";

export const App = () => {
    const calendarClient = createCalendarClient();

    const event = calendarClient.createEvent({
        title: "Test Event",
        startTime: new Date(),
        endTime: new Date(Date.now() + 60 * 60 * 1000), // 1 hour later
    });

    console.log("Event created:", event);
};
