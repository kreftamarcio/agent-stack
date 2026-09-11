import fs from 'fs';
import path from 'path';

const cwd = process.cwd();
const registryPath = path.join(cwd, 'skills', 'registry.json');
const automationsPath = path.join(cwd, 'data', 'valid-skills-for-automations.json');
const catalogPath = path.join(cwd, 'data', 'skills-catalog.json');

const registryData = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
const automationsData = JSON.parse(fs.readFileSync(automationsPath, 'utf8'));

const existingMap = new Map();
for (const skill of automationsData.skills || []) {
  existingMap.set(skill.id, skill);
}

console.log(`Carregados ${existingMap.size} skills pré-existentes de valid-skills-for-automations.json.`);
console.log(`Carregados ${registryData.skills.length} skills canônicas de skills/registry.json.`);

function mapDomainToCategory(domain) {
  switch (domain) {
    case 'security':
      return 'Security & Compliance';
    case 'quality':
      return 'Evals, Quality Assurance & Testing';
    case 'agents':
      return 'AI Agents & LLM Engineering';
    case 'automation':
      return 'Documents, Automation & Office';
    case 'design':
      return 'Design, Frontend & UI/UX';
    case 'mlops':
      return 'Data Science, Analytics & MLOps';
    case 'context':
      return 'Product, Growth & Business Ops';
    case 'integration':
      return 'Coding, DevOps & Infra';
    case 'distributed':
      return 'Coding, DevOps & Infra';
    case 'rag':
      return 'Product, Growth & Business Ops';
    case 'anti-hallucination':
      return 'Security & Compliance';
    case 'plugins':
      return 'Coding, DevOps & Infra';
    default:
      return 'Documents, Automation & Office';
  }
}

let addedCount = 0;
let updatedCount = 0;
const unifiedSkills = [];

for (const regSkill of registryData.skills) {
  const id = regSkill.id;
  const domain = regSkill.domain;
  const filePath = regSkill.path;

  let name = regSkill.name || id;
  let description = `Habilidade canônica Q1: ${name} (${domain})`;

  // Tenta ler o arquivo físico se existir
  if (filePath && fs.existsSync(filePath)) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const nameMatch = content.match(/^name:\s*(.+)$/m);
      const descMatch = content.match(/^description:\s*(.+)$/m);
      if (nameMatch) name = nameMatch[1].trim().replace(/^['\"]|['\"]$/g, '');
      if (descMatch) description = descMatch[1].trim().replace(/^['\"]|['\"]$/g, '');
    } catch (_) {}
  }

  const category = mapDomainToCategory(domain);

  if (existingMap.has(id)) {
    const existing = existingMap.get(id);
    unifiedSkills.push({
      ...existing,
      id,
      name: existing.name || name,
      category: existing.category || category,
      original_category: existing.original_category || category,
      description: existing.description || description,
      domain: domain,
      path: filePath,
      automation_ready: true
    });
    updatedCount++;
  } else {
    unifiedSkills.push({
      id,
      name,
      category,
      original_category: category,
      description,
      recommended_trigger: 'on_webhook_intent_dispatch',
      score: 95,
      rank: 500,
      automation_ready: true,
      domain,
      path: filePath
    });
    addedCount++;
  }
}

// Ordenar por ID para reprodutibilidade
unifiedSkills.sort((a, b) => a.id.localeCompare(b.id));

// Recalcular categorias
const categoriesCount = {};
for (const s of unifiedSkills) {
  categoriesCount[s.category] = (categoriesCount[s.category] || 0) + 1;
}

const finalAutomationsCatalog = {
  total_valid_skills: unifiedSkills.length,
  total_skills: unifiedSkills.length,
  timestamp: new Date().toISOString(),
  canonical_version: '5.026-CANONICAL-UNIFIED',
  categories: categoriesCount,
  macro_categories: categoriesCount,
  skills: unifiedSkills
};

const finalSkillsCatalog = {
  total_skills: unifiedSkills.length,
  extracted_at: new Date().toISOString(),
  canonical_version: '5.026-CANONICAL-UNIFIED',
  engine: 'Q1 Agent Stack — Master Skills Extractor & Consolidator',
  categories: categoriesCount,
  skills: unifiedSkills
};

fs.writeFileSync(automationsPath, JSON.stringify(finalAutomationsCatalog, null, 2), 'utf8');
fs.writeFileSync(catalogPath, JSON.stringify(finalSkillsCatalog, null, 2), 'utf8');

console.log(`\n[✓] SUCESSO DEFINITIVO:`);
console.log(`- Total unificado: ${unifiedSkills.length} skills`);
console.log(`- Novas skills adicionadas: ${addedCount}`);
console.log(`- Skills atualizadas: ${updatedCount}`);
console.log(`- Categorias:`, categoriesCount);
