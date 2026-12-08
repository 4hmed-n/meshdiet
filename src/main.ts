import "./style.css";
import { Document, NodeIO } from "@gltf-transform/core";
import { generateReport } from "./lib/report";
import { optimize, DEFAULT_OPTIONS } from "./lib/optimize";

const dropzone = document.getElementById("dropzone")!;
const fileInput = document.getElementById("file-input") as HTMLInputElement;
const reportDiv = document.getElementById("report")!;
const reportContent = document.getElementById("report-content")!;

const io = new NodeIO();

async function handleFile(file: File): Promise<void> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    // Read glTF
    const doc = await io.readBinary(bytes);

    // Generate report
    const report = generateReport(doc, bytes.length);

    // Display report
    reportContent.textContent = JSON.stringify(report, null, 2);
    reportDiv.style.display = "block";

    // Optimize
    const optimized = await optimize(doc, DEFAULT_OPTIONS);
    const optimizedBytes = await io.writeBinary(optimized);

    console.log(`Original: ${bytes.length} bytes, Optimized: ${optimizedBytes.length} bytes`);
  } catch (err) {
    console.error("Error processing file:", err);
    alert(`Error: ${err instanceof Error ? err.message : String(err)}`);
  }
}

dropzone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) handleFile(file);
});

dropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("active");
});

dropzone.addEventListener("dragleave", () => {
  dropzone.classList.remove("active");
});

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("active");
  const file = e.dataTransfer?.files[0];
  if (file) handleFile(file);
});
