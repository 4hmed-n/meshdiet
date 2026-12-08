/**
 * glTF report generator.
 *
 * Analyzes a glTF document and returns statistics: triangles, draw calls,
 * textures with sizes, total bytes, and warnings.
 */

import type { Document, Root, Mesh, Primitive, Texture } from "@gltf-transform/core";

export interface TextureReport {
  name: string;
  width: number;
  height: number;
  mimeType: string;
  bytes: number;
}

export interface MeshReport {
  name: string;
  triangles: number;
  drawCalls: number;
}

export interface GltfReport {
  totalTriangles: number;
  totalDrawCalls: number;
  totalBytes: number;
  textures: TextureReport[];
  meshes: MeshReport[];
  warnings: string[];
}

/** Count triangles in a primitive. */
function countTriangles(prim: Primitive): number {
  const indices = prim.getIndices();
  const positions = prim.getAttribute("POSITION");
  if (!positions) return 0;

  const vertexCount = positions.getCount();
  const mode = prim.getMode();

  // TRIANGLES = 4, TRIANGLE_STRIP = 5, TRIANGLE_FAN = 6
  if (mode === 4 || mode === undefined) {
    if (indices) return indices.getCount() / 3;
    return vertexCount / 3;
  }
  if (mode === 5) {
    // Triangle strip: n vertices = n-2 triangles
    if (indices) return indices.getCount() - 2;
    return vertexCount - 2;
  }
  if (mode === 6) {
    // Triangle fan: n vertices = n-2 triangles
    if (indices) return indices.getCount() - 2;
    return vertexCount - 2;
  }
  return 0;
}

/** Generate a report for a glTF document. */
export function generateReport(doc: Document, totalBytes: number): GltfReport {
  const root = doc.getRoot();
  const warnings: string[] = [];

  // Textures
  const textures: TextureReport[] = [];
  for (const tex of root.listTextures()) {
    const image = tex.getImage();
    const mimeType = tex.getMimeType() || "application/octet-stream";
    const bytes = image ? image.byteLength : 0;
    const size = tex.getSize();
    const width = size ? size[0] : 0;
    const height = size ? size[1] : 0;
    textures.push({ name: tex.getName() || tex.getURI() || "unnamed", width, height, mimeType, bytes });

    if (width > 2048 || height > 2048) {
      warnings.push(`Texture "${tex.getName()}" is large (${width}x${height}). Consider resizing.`);
    }
  }

  // Meshes
  const meshes: MeshReport[] = [];
  let totalTriangles = 0;
  let totalDrawCalls = 0;

  for (const mesh of root.listMeshes()) {
    let meshTriangles = 0;
    let meshDrawCalls = 0;

    for (const prim of mesh.listPrimitives()) {
      const tris = countTriangles(prim);
      meshTriangles += tris;
      meshDrawCalls += 1;

      // Check for missing normals
      if (!prim.getAttribute("NORMAL")) {
        warnings.push(`Mesh "${mesh.getName()}" primitive missing normals.`);
      }
    }

    meshes.push({ name: mesh.getName() || "unnamed", triangles: meshTriangles, drawCalls: meshDrawCalls });
    totalTriangles += meshTriangles;
    totalDrawCalls += meshDrawCalls;
  }

  // Check for unused accessors/buffers
  const usedAccessors = new Set<unknown>();
  for (const mesh of root.listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      if (prim.getIndices()) usedAccessors.add(prim.getIndices());
      for (const attr of prim.listAttributes()) usedAccessors.add(attr);
    }
  }

  for (const accessor of root.listAccessors()) {
    if (!usedAccessors.has(accessor)) {
      warnings.push(`Unused accessor detected.`);
      break; // One warning is enough
    }
  }

  return {
    totalTriangles,
    totalDrawCalls,
    totalBytes,
    textures,
    meshes,
    warnings,
  };
}
