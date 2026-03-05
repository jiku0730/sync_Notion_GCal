export const App = () => {
    console.log("test");
    const now = new Date();
    const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    console.log("今日の日付:", now);
    console.log("一週間後の日付:", oneWeekLater);

    const calendar = CalendarApp.getDefaultCalendar();
    const events = calendar.getEvents(now, oneWeekLater);

    console.log("カレンダー:", calendar);
    console.log("今後一週間のイベント数:", events.length);

    for (const event of events) {
        console.log("イベントタイトル:", event.getTitle());
        console.log("開始日時:", event.getStartTime());
        console.log("終了日時:", event.getEndTime());
    }
};
