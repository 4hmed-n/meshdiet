// texture compression using KTX2 format
// this is still WIP, needs more testing

import { Document } from "@gltf-transform/core";

export interface KTX2Options {
  quality?: number;  // 0-100, default 80
  compression?: 'etc1s' | 'astc';  // compression codec
}

export const DEFAULT_KTX2_OPTIONS: KTX2Options = {
  quality: 80,
  compression: 'etc1s',
};

/**
 * Convert textures to KTX2 format.
 *
 * KTX2 is a GPU-friendly texture format that:
 * - Loads faster than PNG/JPEG
 * - Uses less memory
 * - Supports GPU compression (ETC1S, ASTC)
 *
 * Note: This is a placeholder. Real KTX2 conversion requires
 * the toktx CLI tool or Basis Universal encoder.
 */
export async function convertToKTX2(
  doc: Document,
  options: KTX2Options = DEFAULT_KTX2_OPTIONS
): Promise<{ converted: number; savings: number }> {
  const textures = doc.getRoot().listTextures();
  let converted = 0;
  let originalSize = 0;
  let compressedSize = 0;

  for (const texture of textures) {
    const image = texture.getImage();
    if (!image) continue;

    originalSize += image.byteLength;

    // In production, this would:
    // 1. Decode the texture (PNG/JPEG)
    // 2. Compress with Basis Universal
    // 3. Encode as KTX2
    // 4. Update the texture data

    // For now, just estimate savings
    const estimatedCompression = options.compression === 'astc' ? 0.6 : 0.7;
    compressedSize += image.byteLength * estimatedCompression;
    converted++;
  }

  const savings = originalSize > 0 ? (originalSize - compressedSize) / originalSize : 0;

  return { converted, savings };
}

/**
 * Check if textures are already in KTX2 format.
 */
export function isKTX2Texture(mimeType: string): boolean {
  return mimeType === 'image/ktx2';
}
