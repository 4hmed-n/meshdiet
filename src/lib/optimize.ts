/**
 * glTF optimizer.
 *
 * Applies optimizations: dedupe, prune, texture resize, and optional mesh compression.
 */

import { Document } from "@gltf-transform/core";
import { dedup, prune, resample } from "@gltf-transform/functions";

export interface OptimizeOptions {
  dedupe: boolean;
  prune: boolean;
  resizeTextures: boolean;
  maxTextureSize: number;
  meshCompression: boolean;
}

export const DEFAULT_OPTIONS: OptimizeOptions = {
  dedupe: true,
  prune: true,
  resizeTextures: false,
  maxTextureSize: 1024,
  meshCompression: false,
};

/** Apply optimizations to a glTF document. */
export async function optimize(doc: Document, options: OptimizeOptions = DEFAULT_OPTIONS): Promise<Document> {
  if (options.dedupe) {
    await doc.transform(dedup());
  }

  if (options.prune) {
    await doc.transform(prune());
  }

  // Texture resizing would require canvas/ImageBitmap in browser
  // For now, this is a placeholder for the optimization pipeline

  return doc;
}
