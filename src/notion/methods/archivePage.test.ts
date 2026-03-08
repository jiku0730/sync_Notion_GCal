import { describe, expect, it, vi } from "vitest";
import { archivePage } from "./archivePage.js";

const mockFetch = vi.fn();
vi.stubGlobal("UrlFetchApp", { fetch: mockFetch });

describe("archivePage", () => {
    it("正しいエンドポイントにarchived:trueをPATCHする", () => {
        mockFetch.mockReturnValue({ getResponseCode: () => 200 });

        archivePage("token-123", "page-456");

        expect(mockFetch).toHaveBeenCalledWith(
            "https://api.notion.com/v1/pages/page-456",
            expect.objectContaining({
                method: "patch",
                headers: expect.objectContaining({
                    Authorization: "Bearer token-123",
                }),
                payload: JSON.stringify({ archived: true }),
            }),
        );
    });
});
