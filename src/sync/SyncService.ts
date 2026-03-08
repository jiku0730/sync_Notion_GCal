import type { ICalendarClient } from "../calendar/types/ICalendarClient.js";
import type { INotionClient } from "../notion/types/INotionClient.js";
import type { ISyncService } from "./types/ISyncService.js";
import { syncCalendarToNotion } from "./methods/syncCalendarToNotion.js";

export const createSyncService = (
    calendarClient: ICalendarClient,
    notionClient: INotionClient,
): ISyncService => {
    return {
        syncCalendarToNotion: () => syncCalendarToNotion(calendarClient, notionClient),
    };
};
