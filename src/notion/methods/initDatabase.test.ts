import { describe, expect, it, vi } from "vitest";
import { initDatabase } from "./initDatabase.js";

const mockSetProperty = vi.fn();
const mockFetch = vi.fn();

vi.stubGlobal("UrlFetchApp", { fetch: mockFetch });
vi.stubGlobal("PropertiesService", {
    getScriptProperties: () => ({ setProperty: mockSetProperty }),
});

describe("initDatabase", () => {
    it("DBを作成してIDを返す", () => {
        mockFetch.mockReturnValue({
            getContentText: () => JSON.stringify({ id: "new-db-id" }),
        });

        const result = initDatabase("token-123", "parent-page-456");

        expect(result).toBe("new-db-id");
    });

    it("作成したDBのIDをPropertiesServiceに保存する", () => {
        mockFetch.mockReturnValue({
            getContentText: () => JSON.stringify({ id: "new-db-id" }),
        });

        initDatabase("token-123", "parent-page-456");

        expect(mockSetProperty).toHaveBeenCalledWith("NOTION_DATABASE_ID", "new-db-id");
    });

    it("正しいpayloadでNotionAPIを呼ぶ", () => {
        mockFetch.mockReturnValue({
            getContentText: () => JSON.stringify({ id: "new-db-id" }),
        });

        initDatabase("token-123", "parent-page-456");

        expect(mockFetch).toHaveBeenCalledWith(
            "https://api.notion.com/v1/databases",
            expect.objectContaining({
                method: "post",
                headers: expect.objectContaining({
                    Authorization: "Bearer token-123",
                }),
            }),
        );
    });
});
