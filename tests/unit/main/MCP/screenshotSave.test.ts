/**
 * get_screenshot: what it saves, where, and what it refuses to claim.
 *
 * Both behaviours under test here were reported as "the save reports success
 * but writes nothing":
 *
 *   - A node export that failed fell back to Electron's capturePage — a shot of
 *     the whole editor window — and returned it as a *success*, complete with a
 *     `savedTo`. A batch of node exports produced a pile of byte-identical
 *     window captures, every one of them reported fine.
 *   - A relative `savePath` was resolved against `process.cwd()`, which in a
 *     packaged app is wherever the launcher started the process. The write
 *     succeeded and `savedTo` was accurate — just nowhere near where the caller
 *     was looking.
 */

import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ToolHandlers, type ToolContext } from "Main/MCP/handlers/ToolHandlers";

const PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

let tmpDir: string;
let saveBaseDir: string;

/** Text part of a tool response, parsed back into the meta object. */
function metaOf(response: any): Record<string, any> {
  const textPart = response.content.find((c: any) => c.type === "text");
  return textPart ? JSON.parse(textPart.text) : {};
}

interface HarnessOptions {
  /** What the in-page screenshot script resolves to. */
  execResult: any;
  /** Set when capturePage is expected to be reachable. */
  capturePage?: () => { toPNG: () => Buffer };
}

function makeHandlers({ execResult, capturePage }: HarnessOptions) {
  const calls = { exec: 0, capturePage: 0 };

  const ctx: ToolContext = {
    viewProvider: {
      executeInBrowserView: async () => {
        calls.exec++;
        return execResult;
      },
      getActiveTabView: () =>
        ({
          getVisible: () => true,
          webContents: {
            capturePage: async () => {
              calls.capturePage++;
              const image = capturePage ? capturePage() : { toPNG: () => Buffer.from("png") };
              // A 1x1 window: nothing for the maxDimension cap to shrink.
              return { getSize: () => ({ width: 1, height: 1 }), ...image };
            },
          },
        }) as any,
    } as any,
    log: { info: () => {}, warn: () => {}, error: () => {}, debug: () => {} },
    codeConnectMap: new Map(),
    assetStore: new Map(),
    getPort: () => 3845,
    getSaveBaseDir: () => saveBaseDir,
    // Waiting for a loading editor is covered in backgroundTab.test.ts.
    editorWaitMs: 0,
  };

  return { handlers: new ToolHandlers(ctx), calls };
}

beforeEach(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "figma-mcp-shot-"));
  saveBaseDir = path.join(tmpDir, "export-dir");
  fs.mkdirSync(saveBaseDir, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe("get_screenshot: a failed node export does not silently become a window capture", () => {
  test("a nodeId that cannot be exported returns an error and saves nothing", async () => {
    const target = path.join(tmpDir, "node.png");
    const { handlers, calls } = makeHandlers({
      execResult: { error: "Figma Plugin API not available — ensure a file is open" },
    });

    const response: any = await handlers.toolGetScreenshot({
      nodeId: "342:8204",
      savePath: target,
    });

    expect(response.isError).toBe(true);
    expect(fs.existsSync(target)).toBe(false);
    // The fallback must not even be attempted: it cannot answer the question.
    expect(calls.capturePage).toBe(0);
  });

  test("the error names the node and says the screenshot was not saved", async () => {
    const { handlers } = makeHandlers({ execResult: { error: "Node not found: 1:2" } });
    const response: any = await handlers.toolGetScreenshot({ nodeId: "1:2" });

    const text = response.content.map((c: any) => c.text).join("\n");
    expect(text).toContain("1:2");
    expect(text.toLowerCase()).toContain("not saved");
  });

  test("with no nodeId the window capture is still offered, but marked degraded", async () => {
    const target = path.join(tmpDir, "window.png");
    const { handlers, calls } = makeHandlers({
      execResult: { error: "No node selected" },
      capturePage: () => ({ toPNG: () => Buffer.from(PNG_BASE64, "base64") }),
    });

    const response: any = await handlers.toolGetScreenshot({ savePath: target });

    expect(response.isError).toBeUndefined();
    expect(calls.capturePage).toBe(1);

    const meta = metaOf(response);
    expect(meta.degraded).toBeTruthy();
    expect(meta.nodeName).toContain("capturePage fallback");
    expect(meta.savedTo).toBe(target);
    expect(fs.existsSync(target)).toBe(true);
  });

  // The capture used to say "Plugin API unavailable" when the API was fine and
  // simply nothing was selected — sending the agent after the wrong problem.
  test("nothing selected: the capture says that, not that the API is missing", async () => {
    const { handlers } = makeHandlers({
      execResult: { error: "No node selected", noSelection: true },
      capturePage: () => ({ toPNG: () => Buffer.from(PNG_BASE64, "base64") }),
    });

    const meta = metaOf(await handlers.toolGetScreenshot({}));

    expect(meta.degraded).toContain("Nothing is selected");
    expect(meta.degraded).not.toContain("unavailable");
  });

  test("API missing: the capture carries the reason the script gave", async () => {
    const reason = "Figma Plugin API not available — you can only view this file";
    const { handlers } = makeHandlers({
      execResult: { error: reason },
      capturePage: () => ({ toPNG: () => Buffer.from(PNG_BASE64, "base64") }),
    });

    const meta = metaOf(await handlers.toolGetScreenshot({}));

    expect(meta.degraded).toContain(reason);
  });

  test("a successful node export is not marked degraded", async () => {
    const { handlers, calls } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame 280" },
    });

    const response: any = await handlers.toolGetScreenshot({ nodeId: "1:2" });

    expect(calls.capturePage).toBe(0);
    const meta = metaOf(response);
    expect(meta.degraded).toBeUndefined();
    expect(meta.nodeName).toBe("Frame 280");
  });
});

describe("get_screenshot: where a relative savePath lands", () => {
  test("a relative path resolves against the export directory, not the cwd", async () => {
    const { handlers } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" },
    });

    const response: any = await handlers.toolGetScreenshot({
      nodeId: "1:2",
      savePath: "shots/frame.png",
    });

    const meta = metaOf(response);
    const expected = path.join(saveBaseDir, "shots", "frame.png");

    expect(meta.savedTo).toBe(expected);
    expect(fs.existsSync(expected)).toBe(true);
    // And it is emphatically not next to wherever the process was started.
    expect(meta.savedTo).not.toBe(path.resolve(process.cwd(), "shots/frame.png"));
  });

  test("the response says which directory a relative path was resolved from", async () => {
    const { handlers } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" },
    });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: "frame.png" }));
    expect(meta.resolvedFrom).toBe(saveBaseDir);
  });

  test("an absolute path is used verbatim and reported without resolvedFrom", async () => {
    const target = path.join(tmpDir, "exact", "here.png");
    const { handlers } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" },
    });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target }));

    expect(meta.savedTo).toBe(target);
    expect(meta.resolvedFrom).toBeUndefined();
    expect(fs.existsSync(target)).toBe(true);
  });

  test("missing directories are created", async () => {
    const target = path.join(tmpDir, "a", "b", "c", "deep.png");
    const { handlers } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" },
    });

    await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target });
    expect(fs.existsSync(target)).toBe(true);
  });
});

describe("get_screenshot: a failed write never reports success", () => {
  test("an unwritable destination reports saveError and no savedTo", async () => {
    // A path whose parent is a regular file: mkdir cannot create it.
    const blocker = path.join(tmpDir, "not-a-directory");
    fs.writeFileSync(blocker, "");
    const target = path.join(blocker, "nested", "shot.png");

    const { handlers } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" },
    });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target }));

    expect(meta.savedTo).toBeUndefined();
    expect(meta.saveError).toBeTruthy();
    // The failing path is named, so the caller can see where it tried to write.
    expect(meta.saveError).toContain(target);
  });

  test("no savePath means no save claim at all", async () => {
    const { handlers } = makeHandlers({
      execResult: { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" },
    });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2" }));

    expect(meta.savedTo).toBeUndefined();
    expect(meta.saveError).toBeUndefined();
  });
});

describe("get_screenshot: savePath cannot be aimed at a non-PNG file", () => {
  const exportOk = { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" };

  test("a path without a .png extension is refused and nothing is written", async () => {
    const target = path.join(tmpDir, ".bashrc");
    const { handlers } = makeHandlers({ execResult: exportOk });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target }));

    expect(meta.savedTo).toBeUndefined();
    expect(meta.saveError).toContain(".png");
    expect(fs.existsSync(target)).toBe(false);
  });

  test("an existing file that is not a PNG is left untouched, even if named .png", async () => {
    const target = path.join(tmpDir, "notes.png");
    fs.writeFileSync(target, "precious text");
    const { handlers } = makeHandlers({ execResult: exportOk });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target }));

    expect(meta.savedTo).toBeUndefined();
    expect(meta.saveError).toBeTruthy();
    expect(fs.readFileSync(target, "utf8")).toBe("precious text");
  });

  test("a symlink is refused, so the write cannot land on its target", async () => {
    const victim = path.join(tmpDir, "victim.txt");
    fs.writeFileSync(victim, "keep me");
    const link = path.join(tmpDir, "link.png");
    fs.symlinkSync(victim, link);
    const { handlers } = makeHandlers({ execResult: exportOk });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: link }));

    expect(meta.savedTo).toBeUndefined();
    expect(fs.readFileSync(victim, "utf8")).toBe("keep me");
  });

  test("re-exporting over a previous screenshot still works", async () => {
    const target = path.join(tmpDir, "again.png");
    fs.writeFileSync(target, Buffer.from(PNG_BASE64, "base64"));
    const { handlers } = makeHandlers({ execResult: exportOk });

    const meta = metaOf(await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target }));

    expect(meta.savedTo).toBe(target);
    expect(meta.saveError).toBeUndefined();
  });
});

describe("Figma AI image tools: savePath gets the same guard", () => {
  const generated = { base64: PNG_BASE64, ms: 1, model: "m" };
  const vectorized = { svg: '<svg xmlns="http://www.w3.org/2000/svg"/>', ms: 1, model: "m" };

  test("generate_image will not write over a dotfile", async () => {
    const target = path.join(tmpDir, ".bashrc");
    fs.writeFileSync(target, "export PATH=...");
    const { handlers } = makeHandlers({ execResult: generated });

    const meta = metaOf(
      await handlers.toolFigmaAiGenerateImage({ prompt: "a leaf", savePath: target }),
    );

    expect(meta.savedTo).toBeUndefined();
    expect(meta.saveError).toContain(".png");
    expect(fs.readFileSync(target, "utf8")).toBe("export PATH=...");
  });

  test("generate_image will not write through a symlink", async () => {
    const victim = path.join(tmpDir, "victim.txt");
    fs.writeFileSync(victim, "keep me");
    const link = path.join(tmpDir, "leaf.png");
    fs.symlinkSync(victim, link);
    const { handlers } = makeHandlers({ execResult: generated });

    const meta = metaOf(
      await handlers.toolFigmaAiGenerateImage({ prompt: "a leaf", savePath: link }),
    );

    expect(meta.savedTo).toBeUndefined();
    expect(fs.readFileSync(victim, "utf8")).toBe("keep me");
  });

  test("without savePath the image lands under the export directory", async () => {
    const { handlers } = makeHandlers({ execResult: generated });

    const meta = metaOf(await handlers.toolFigmaAiGenerateImage({ prompt: "a leaf" }));

    expect(meta.savedTo.startsWith(path.join(saveBaseDir, "figma-ai"))).toBe(true);
    expect(fs.existsSync(meta.savedTo)).toBe(true);
  });

  test("edit_image (vectorize) writes an .svg, may replace an SVG, never another file", async () => {
    const svg = path.join(tmpDir, "icon.svg");
    fs.writeFileSync(svg, '<?xml version="1.0"?><svg/>');
    const notes = path.join(tmpDir, "notes.svg");
    fs.writeFileSync(notes, "precious text");
    const { handlers } = makeHandlers({ execResult: vectorized });
    const edit = (savePath: string) =>
      handlers.toolFigmaAiEditImage({ nodeId: "1:2", operation: "vectorize", savePath });

    expect(metaOf(await edit(svg)).savedTo).toBe(svg);
    expect(metaOf(await edit(notes)).savedTo).toBeUndefined();
    expect(fs.readFileSync(notes, "utf8")).toBe("precious text");
  });
});

describe("get_screenshot: a saved image is not sent twice", () => {
  const ok = { base64: PNG_BASE64, nodeId: "1:2", nodeName: "Frame" };
  const kinds = (response: any) => response.content.map((c: any) => c.type);

  test("without savePath the image comes back inline", async () => {
    const { handlers } = makeHandlers({ execResult: ok });
    expect(kinds(await handlers.toolGetScreenshot({ nodeId: "1:2" }))).toEqual(["image", "text"]);
  });

  test("with savePath only the path comes back, and the file is there", async () => {
    const target = path.join(tmpDir, "shot.png");
    const { handlers } = makeHandlers({ execResult: ok });
    const response: any = await handlers.toolGetScreenshot({ nodeId: "1:2", savePath: target });
    expect(kinds(response)).toEqual(["text"]);
    expect(metaOf(response).savedTo).toBe(target);
    expect(fs.readFileSync(target).toString("base64")).toBe(PNG_BASE64);
  });

  test("when the file cannot be written the image comes back inline after all", async () => {
    const blocker = path.join(tmpDir, "not-a-dir");
    fs.writeFileSync(blocker, "x");
    const { handlers } = makeHandlers({ execResult: ok });
    const response: any = await handlers.toolGetScreenshot({
      nodeId: "1:2",
      savePath: path.join(blocker, "shot.png"),
    });
    expect(kinds(response)).toEqual(["image", "text"]);
    expect(metaOf(response).saveError).toBeTruthy();
  });
});
