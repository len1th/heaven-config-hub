import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = path.join(root, 'configs', 'index.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const requiredGroups = ['esp', 'glow', 'visual', 'tools', 'ui', 'keybinds', 'skins'];
const ids = new Set();
const files = new Set();
const errors = [];

if (catalog.schema_version !== 1 || !Array.isArray(catalog.configs)) {
  errors.push('configs/index.json katalog formatı geçersiz.');
} else {
  for (const item of catalog.configs) {
    if (!item.id || !item.name || !item.author || !item.description) errors.push(`Eksik katalog alanı: ${item.id || '(isimsiz)'}`);
    if (ids.has(item.id)) errors.push(`Tekrarlanan id: ${item.id}`);
    ids.add(item.id);
    if (!Array.isArray(item.tags) || !Array.isArray(item.features)) errors.push(`${item.id}: tags/features dizi olmalı.`);
    if (!/^configs\/[a-z0-9-]+\.json$/.test(item.file || '')) errors.push(`${item.id}: geçersiz config yolu.`);
    if (files.has(item.file)) errors.push(`Tekrarlanan dosya: ${item.file}`);
    files.add(item.file);

    const configPath = path.join(root, item.file || 'missing');
    if (!fs.existsSync(configPath)) {
      errors.push(`${item.id}: dosya bulunamadı.`);
      continue;
    }
    let config;
    try { config = JSON.parse(fs.readFileSync(configPath, 'utf8')); }
    catch { errors.push(`${item.id}: JSON geçersiz.`); continue; }
    if (config.version !== 2) errors.push(`${item.id}: config version 2 olmalı.`);
    for (const group of requiredGroups) {
      if (!config[group] || typeof config[group] !== 'object' || Array.isArray(config[group])) errors.push(`${item.id}: ${group} grubu eksik.`);
    }
    const fov = config.tools?.camera_fov;
    if (!Number.isInteger(fov) || fov < 80 || fov > 130) errors.push(`${item.id}: camera_fov 80-130 arasında tam sayı olmalı.`);
  }
}

if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join('\n'));
  process.exit(1);
}
console.log(`${catalog.configs.length} config doğrulandı.`);
