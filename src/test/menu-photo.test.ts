import { afterEach, describe, expect, it, vi } from "vitest";
import { optimizeMenuPhoto } from "@/lib/menu-photo";

function createCanvasContext() {
  const context = Object.create(null) as CanvasRenderingContext2D;
  context.drawImage = vi.fn();
  return context;
}

describe("optimizeMenuPhoto", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("resizes large photos and uploads the smaller WebP result", async () => {
    const bitmap = { width: 1600, height: 800, close: vi.fn() };
    const context = createCanvasContext();
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
    vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
      callback(new Blob(["small"], { type: "image/webp" }));
    });

    const original = new File(["original photo"], "burger.jpg", { type: "image/jpeg" });
    const optimized = await optimizeMenuPhoto(original);

    expect(getContext).toHaveBeenCalledWith("2d");
    expect(context.drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 960, 480);
    expect(optimized.name).toBe("burger.webp");
    expect(optimized.type).toBe("image/webp");
    expect(optimized.size).toBeLessThan(original.size);
    expect(bitmap.close).toHaveBeenCalledOnce();
  });

  it("keeps an already small photo when WebP would increase its size", async () => {
    const bitmap = { width: 500, height: 400, close: vi.fn() };
    const context = createCanvasContext();
    vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback) => {
      callback(new Blob(["larger webp result"], { type: "image/webp" }));
    });

    const original = new File(["small original"], "burger.png", { type: "image/png" });

    await expect(optimizeMenuPhoto(original)).resolves.toBe(original);
    expect(bitmap.close).toHaveBeenCalledOnce();
  });
});
