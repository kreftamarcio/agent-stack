import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const REGISTRY_PATH = path.join(REPO_ROOT, "skills", "registry.json");

function findSkillFiles(dir: string, fileList: string[] = []): string[] {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const file of files) {
    if (file.isDirectory() && file.name !== "node_modules" && file.name !== ".git") {
      findSkillFiles(path.join(dir, file.name), fileList);
    } else if (file.isFile() && file.name === "SKILL.md") {
      fileList.push(path.join(dir, file.name));
    }
  }
  return fileList;
}

const allSkillPaths = findSkillFiles(REPO_ROOT);

// Read existing registry to preserve data
const existingRegistry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
const existingSkillsMap = new Map();
for (const s of existingRegistry.skills) {
  existingSkillsMap.set(s.id, s);
}

const newSkills = [];

for (const skillPath of allSkillPaths) {
  const relPath = path.relative(REPO_ROOT, skillPath).replace(/\\/g, "/");
  const content = fs.readFileSync(skillPath, "utf8");
  
  // Extract name/id from yaml if possible
  const nameMatch = content.match(/^name:\s*(.+)$/m);
  let id = path.basename(path.dirname(skillPath));
  let name = id.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  
  if (nameMatch) {
    // If the yaml 'name' is slug-like, we can use it as ID, else as name
    const yamlName = nameMatch[1].replace(/['"]/g, "").trim();
    if (yamlName.includes("-") && yamlName.toLowerCase() === yamlName) {
      id = yamlName;
      name = id.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    } else {
      name = yamlName;
    }
  }

  if (existingSkillsMap.has(id)) {
    const existing = existingSkillsMap.get(id);
    existing.path = relPath; // ensure path is correct
    newSkills.push(existing);
  } else {
    newSkills.push({
      id,
      name,
      domain: "automation",
      path: relPath,
      status: "unverified",
      guardrails: { maxAttempts: 3, timeoutMs: 120000, evidenceRequired: true, humanApprovalForWrites: true },
      validation: { adversarialCases: 0, passedCases: 0, lastRun: null },
      modules: []
    });
  }
}

existingRegistry.skills = newSkills;
existingRegistry.generatedAt = new Date().toISOString();

fs.writeFileSync(REGISTRY_PATH, JSON.stringify(existingRegistry, null, 2));

console.log(`Extracted ${newSkills.length} skills to ${REGISTRY_PATH}`);
