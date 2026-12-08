/**
 * Tests for glTF report generator.
 */

import { describe, expect, it } from "vitest";
import { Document, NodeIO } from "@gltf-transform/core";
import { generateReport } from "../../src/lib/report";

/** Create a minimal glTF document with one mesh. */
function createTestDocument(): Document {
  const doc = new Document();

  // Create a buffer
  const buffer = doc.createBuffer("buffer");

  // Create a simple triangle mesh
  const positions = doc
    .createAccessor()
    .setArray(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]))
    .setType("VEC3")
    .setBuffer(buffer);

  const prim = doc.createPrimitive().setAttribute("POSITION", positions);
  const mesh = doc.createMesh("triangle").addPrimitive(prim);
  doc.createScene("scene").addChild(doc.createNode("node").setMesh(mesh));

  return doc;
}

describe("generateReport", () => {
  it("reports triangles for a simple mesh", () => {
    const doc = createTestDocument();
    const report = generateReport(doc, 1000);

    expect(report.totalTriangles).toBe(1); // 3 vertices / 3 = 1 triangle
    expect(report.totalDrawCalls).toBe(1);
    expect(report.totalBytes).toBe(1000);
    expect(report.meshes).toHaveLength(1);
    expect(report.meshes[0].name).toBe("triangle");
  });

  it("reports no textures when none exist", () => {
    const doc = createTestDocument();
    const report = generateReport(doc, 1000);

    expect(report.textures).toHaveLength(0);
  });

  it("reports warnings for missing normals", () => {
    const doc = createTestDocument();
    const report = generateReport(doc, 1000);

    // Our test mesh has no normals
    expect(report.warnings.some((w) => w.includes("normals"))).toBe(true);
  });

  it("handles empty document", () => {
    const doc = new Document();
    const report = generateReport(doc, 0);

    expect(report.totalTriangles).toBe(0);
    expect(report.totalDrawCalls).toBe(0);
    expect(report.meshes).toHaveLength(0);
    expect(report.textures).toHaveLength(0);
  });
});
