import { describe, it, expect } from "vitest";
import {
  isVideoUrl,
  onlyImages,
  firstImage,
  videoPosterUrl,
  videoPlayUrl,
} from "./media";
import { getProductImage } from "@/lib/website";

const FOTO = "https://res.cloudinary.com/demo/image/upload/v1/inventory/tv.jpg";
const VIDEO =
  "https://res.cloudinary.com/demo/video/upload/v1/inventory/tv-demo.mp4";

describe("media · fotos y videos de la galería", () => {
  it("reconoce videos por la URL de Cloudinary o la extensión", () => {
    expect(isVideoUrl(VIDEO)).toBe(true);
    expect(isVideoUrl("https://cdn.x.com/a.MOV")).toBe(true);
    expect(isVideoUrl("https://cdn.x.com/a.webm?v=1")).toBe(true);
    expect(isVideoUrl(FOTO)).toBe(false);
    expect(isVideoUrl(null)).toBe(false);
  });

  it("onlyImages y firstImage nunca devuelven un video", () => {
    expect(onlyImages([VIDEO, FOTO])).toEqual([FOTO]);
    expect(firstImage([VIDEO, FOTO])).toBe(FOTO);
    expect(firstImage(VIDEO)).toBeNull();
    expect(firstImage(FOTO)).toBe(FOTO);
    expect(firstImage(undefined)).toBeNull();
  });

  it("videoPosterUrl cambia la extensión a .jpg solo en Cloudinary", () => {
    expect(videoPosterUrl(VIDEO)).toBe(
      "https://res.cloudinary.com/demo/video/upload/v1/inventory/tv-demo.jpg",
    );
    expect(videoPosterUrl("https://cdn.x.com/a.mp4")).toBeNull();
  });

  it("getProductImage (cards, carrito, SEO) salta los videos", () => {
    expect(getProductImage({ images: [VIDEO, FOTO] })).toBe(FOTO);
    expect(getProductImage({ image: VIDEO, images: [VIDEO, FOTO] })).toBe(FOTO);
    expect(getProductImage({ image: FOTO })).toBe(FOTO);
    expect(getProductImage({ images: [VIDEO] })).toBeNull();
  });
});

describe("media · reproducción de videos", () => {
  it("videoPlayUrl convierte .mov a .mp4 solo en Cloudinary", () => {
    expect(
      videoPlayUrl("https://res.cloudinary.com/demo/video/upload/v1/a.MOV"),
    ).toBe("https://res.cloudinary.com/demo/video/upload/v1/a.mp4");
    expect(videoPlayUrl(VIDEO)).toBe(VIDEO);
    expect(videoPlayUrl("https://cdn.x.com/a.mov")).toBe(
      "https://cdn.x.com/a.mov",
    );
  });
});
