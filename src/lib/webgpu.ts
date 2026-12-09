// WebGPU renderer support for meshdiet
// this is experimental and might not work on all browsers
// WebGPU is the new hotness replacing WebGL

import { Document } from "@gltf-transform/core";

export interface WebGPUSupport {
  supported: boolean;
  adapter?: string;
  features: string[];
}

/**
 * Check if WebGPU is supported in the current browser.
 */
export async function checkWebGPUSupport(): Promise<WebGPUSupport> {
  // @ts-ignore - navigator.gpu might not exist
  if (!navigator.gpu) {
    return { supported: false, features: [] };
  }

  try {
    // @ts-ignore
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return { supported: false, features: [] };
    }

    const features: string[] = [];

    // check for common features
    // @ts-ignore
    if (adapter.features.has('texture-compression-bc')) {
      features.push('BC texture compression');
    }
    // @ts-ignore
    if (adapter.features.has('texture-compression-etc2')) {
      features.push('ETC2 texture compression');
    }
    // @ts-ignore
    if (adapter.features.has('texture-compression-astc')) {
      features.push('ASTC texture compression');
    }

    return {
      supported: true,
      adapter: adapter.name || 'Unknown GPU',
      features,
    };
  } catch (err) {
    return { supported: false, features: [] };
  }
}

/**
 * Optimize document for WebGPU rendering.
 *
 * WebGPU has different requirements than WebGL:
 * - Prefers BC/ETC2/ASTC texture compression
 * - Can handle larger meshes
 * - Better performance with indexed geometry
 */
export async function optimizeForWebGPU(doc: Document): Promise<{ warnings: string[] }> {
  const warnings: string[] = [];

  // check texture formats
  const textures = doc.getRoot().listTextures();
  for (const tex of textures) {
    const mimeType = tex.getMimeType();
    if (mimeType === 'image/png' || mimeType === 'image/jpeg') {
      warnings.push(`Texture "${tex.getName()}" uses ${mimeType}. Consider KTX2 with BC/ASTC for WebGPU.`);
    }
  }

  // check mesh complexity
  const meshes = doc.getRoot().listMeshes();
  let totalVertices = 0;
  for (const mesh of meshes) {
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (pos) totalVertices += pos.getCount();
    }
  }

  if (totalVertices > 1000000) {
    warnings.push(`High vertex count (${totalVertices}). WebGPU can handle it but consider LOD.`);
  }

  return { warnings };
}
