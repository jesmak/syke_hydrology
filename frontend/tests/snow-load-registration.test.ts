import { expect, test, vi } from "vitest";

// A file of its own, as the first copy has to be loaded into a page that has none.
test("the snow load card registers itself and its editor once, however many times its file is loaded", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => undefined);

    await import("../src/syke-snow-load-card");
    const card = customElements.get("syke-snow-load-card");
    const editor = customElements.get("syke-snow-load-card-editor");
    vi.resetModules();
    await import("../src/syke-snow-load-card");

    expect(card).toBeDefined();
    expect(editor).toBeDefined();
    expect(customElements.get("syke-snow-load-card")).toBe(card);
    expect(customElements.get("syke-snow-load-card-editor")).toBe(editor);
    expect((window as unknown as { customCards: unknown[] }).customCards).toEqual([
        {
            type: "syke-snow-load-card",
            name: "SYKE snow load",
            description: expect.any(String),
            documentationURL: "https://github.com/jesmak/syke_hydrology#snow-load-card",
            preview: true,
        },
    ]);
    expect(info).toHaveBeenCalledTimes(1);
    expect(info.mock.calls[0]?.[0]).toContain("SYKE-SNOW-LOAD-CARD");
});
