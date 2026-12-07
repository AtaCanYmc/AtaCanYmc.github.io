import { readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RxResumeClient } from 'reactive-resume-api-client-js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const resumePath = resolve(root, 'src/data/resume.json');
const featuredPath = resolve(root, 'src/data/featured.json');

function assertString(value, label) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`${label} must be a non-empty string.`);
  }
}

function validateResumeData(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Resume data must be an object.');
  }
  assertString(data.sourceUrl, 'sourceUrl');
  if (!Array.isArray(data.experience) || !Array.isArray(data.education) || !Array.isArray(data.sourceErrors)) {
    throw new Error('Resume data is missing a required collection.');
  }

  for (const item of data.experience) {
    assertString(item.id, 'Experience id');
    assertString(item.company, 'Experience company');
    assertString(item.position, 'Experience position');
    if (!Array.isArray(item.summary)) {
      throw new Error(`Experience summary for ${item.company} must be an array.`);
    }
  }

  for (const item of data.education) {
    assertString(item.id, 'Education id');
    assertString(item.institution, 'Education institution');
    if (!Array.isArray(item.summary)) {
      throw new Error(`Education summary for ${item.institution} must be an array.`);
    }
  }
}

function cleanText(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function sanitizeUrl(value) {
  const raw = typeof value === 'string' ? value : value && typeof value === 'object' ? value.href : null;
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function decodeEntities(text) {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function sanitizeSummary(raw) {
  if (Array.isArray(raw)) {
    return raw.flatMap((entry) => sanitizeSummary(entry));
  }
  if (typeof raw !== 'string' || raw.trim().length === 0) {
    return [];
  }

  const withBreaks = raw
    .replace(/<\/li>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '')
    .replace(/<[^>]+>/g, '');

  return decodeEntities(withBreaks)
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s•\-*]+/, '').trim())
    .filter((line) => line.length > 0);
}

function isVisibleItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.visible === false || item.hidden === true) return false;
  return true;
}

function normalizeExperience(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(isVisibleItem)
    .map((item, index) => ({
      id: cleanText(item.id) ?? `exp-${index + 1}`,
      company: cleanText(item.company ?? item.name) ?? 'Unknown',
      position: cleanText(item.position ?? item.title) ?? 'Role',
      location: cleanText(item.location),
      date: cleanText(item.date ?? item.period),
      url: sanitizeUrl(item.url ?? item.website?.url),
      summary: sanitizeSummary(item.summary ?? item.description),
    }));
}

function normalizeEducation(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter(isVisibleItem)
    .map((item, index) => ({
      id: cleanText(item.id) ?? `edu-${index + 1}`,
      institution: cleanText(item.institution ?? item.school) ?? 'Unknown',
      studyType: cleanText(item.studyType ?? item.degree),
      area: cleanText(item.area ?? item.field),
      score: cleanText(item.score ?? item.gpa ?? item.grade),
      date: cleanText(item.date ?? item.period),
      url: sanitizeUrl(item.url ?? item.website?.url),
      summary: sanitizeSummary(item.summary ?? item.description),
    }));
}

function stableComparable(data) {
  return JSON.stringify({
    sourceUrl: data.sourceUrl,
    experience: data.experience,
    education: data.education,
    sourceErrors: data.sourceErrors,
  });
}

async function readExistingSnapshot() {
  try {
    const raw = await readFile(resumePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function writeAtomicJson(targetPath, data) {
  const tempPath = `${targetPath}.tmp`;
  await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(tempPath, targetPath);
}

async function main() {
  if (process.argv.includes('--validate')) {
    const existing = JSON.parse(await readFile(resumePath, 'utf8'));
    validateResumeData(existing);
    console.log(
      `Validated resume snapshot (${existing.experience.length} experience, ${existing.education.length} education).`,
    );
    return;
  }

  const featured = JSON.parse(await readFile(featuredPath, 'utf8'));
  const resumeConfig = featured.resume ?? {};
  const baseUrl = process.env.RXRESUME_URL || resumeConfig.baseUrl || 'https://rxresu.me';
  const username = process.env.RXRESUME_USERNAME || resumeConfig.username || 'atacanymc';
  const slug = process.env.RXRESUME_SLUG || resumeConfig.slug || '001-ata-can-yaymaci-cv';
  const apiKey = process.env.RXRESUME_API_KEY;
  const token = process.env.RXRESUME_TOKEN;
  const resumeId = process.env.RXRESUME_RESUME_ID;
  const sourceUrl = `https://rx.cv/${username}/${slug}`;

  const client = new RxResumeClient({
    baseUrl,
    ...(apiKey ? { apiKey } : {}),
    ...(token ? { token } : {}),
    timeout: 30_000,
  });

  const useAuthenticated = Boolean((apiKey || token) && resumeId);
  const resume = useAuthenticated
    ? await client.resumes.get(resumeId)
    : await client.resumes.getPublicResume(username, slug);

  const sections = resume?.data?.sections ?? {};
  const experience = normalizeExperience(sections.experience?.items);
  const education = normalizeEducation(sections.education?.items);

  const nextSnapshot = {
    generatedAt: new Date().toISOString(),
    sourceUrl,
    experience,
    education,
    sourceErrors: [],
  };

  validateResumeData(nextSnapshot);

  const existing = await readExistingSnapshot();
  if (existing && stableComparable(existing) === stableComparable(nextSnapshot)) {
    console.log('Resume snapshot unchanged; skipping write.');
    return;
  }

  await writeAtomicJson(resumePath, nextSnapshot);
  console.log(
    `Updated resume snapshot (${experience.length} experience, ${education.length} education).`,
  );
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
