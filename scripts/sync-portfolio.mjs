import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const portfolioPath = resolve(root, 'src/data/portfolio.json');
const featuredPath = resolve(root, 'src/data/featured.json');
const githubLogin = 'AtaCanYmc';
const clusterIds = new Set(['agents', 'serverless', 'hardware', 'ecosystem']);

function slug(value) {
  return value.toLocaleLowerCase('en').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function assertString(value, label) {
  if (typeof value !== 'string' || value.length === 0) {
    throw new Error(`${label} must be a non-empty string.`);
  }
}

function validateData(data) {
  if (!data || typeof data !== 'object') throw new Error('Portfolio data must be an object.');
  if (!Array.isArray(data.repositories) || !Array.isArray(data.packages) ||
      !Array.isArray(data.homebrew) || !Array.isArray(data.sourceErrors)) {
    throw new Error('Portfolio data is missing a required collection.');
  }

  for (const repository of data.repositories) {
    assertString(repository.name, 'Repository name');
    assertString(repository.url, `Repository URL for ${repository.name}`);
    if (repository.category !== null && !clusterIds.has(repository.category)) {
      throw new Error(`Unknown category for repository ${repository.name}.`);
    }
  }

  for (const item of [...data.packages, ...data.homebrew]) {
    assertString(item.name, 'Package name');
    assertString(item.url, `Package URL for ${item.name}`);
    if (item.monthlyDownloads !== null &&
        (!Number.isFinite(item.monthlyDownloads) || item.monthlyDownloads < 0)) {
      throw new Error(`Invalid download count for ${item.name}.`);
    }
  }
}

async function fetchJson(url, options = {}) {
  const response = await fetchResponse(url, options);
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText} for ${url}`);
  }
  return response.json();
}

async function fetchResponse(url, options = {}) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          accept: 'application/vnd.github+json, application/json',
          'user-agent': 'AtaCanYmc-portfolio-sync',
          ...options.headers,
        },
        signal: AbortSignal.timeout(25_000),
      });
      if (response.ok || response.status === 404 ||
          ![429, 500, 502, 503, 504].includes(response.status) || attempt === 2) {
        return response;
      }

      const retryAfter = Number(response.headers.get('retry-after'));
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? Math.min(retryAfter * 1000, 10_000)
        : 500 * (2 ** attempt);
      await new Promise((resolveWait) => setTimeout(resolveWait, waitMs));
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise((resolveWait) => setTimeout(resolveWait, 500 * (2 ** attempt)));
    }
  }
  throw new Error(`Request failed after retries: ${url}`);
}

async function fetchGithubRepositories(token, configuredOrgs = []) {
  if (!token) {
    throw new Error('GITHUB_TOKEN is required to fetch repository releases within the API quota.');
  }
  const authHeaders = { headers: { authorization: `Bearer ${token}` } };
  const rawRepositories = [];
  for (let page = 1; ; page += 1) {
    const batch = await fetchJson(
      `https://api.github.com/users/${githubLogin}/repos?type=owner&sort=updated&per_page=100&page=${page}`,
      authHeaders,
    );
    rawRepositories.push(...batch.filter((repository) =>
      !repository.private && repository.owner.login.toLowerCase() === githubLogin.toLowerCase(),
    ));
    if (batch.length < 100) break;
  }

  const publicOrgs = await fetchJson(
    `https://api.github.com/users/${githubLogin}/orgs?per_page=100`,
    authHeaders,
  ).then((orgs) => orgs.map((org) => org.login)).catch(() => []);

  const orgs = [...new Map(
    [...configuredOrgs, ...publicOrgs]
      .filter((org) => typeof org === 'string' && org.trim().length > 0)
      .map((org) => [org.trim().toLowerCase(), org.trim()]),
  ).values()];

  for (const org of orgs) {
    for (let page = 1; ; page += 1) {
      const batch = await fetchJson(
        `https://api.github.com/orgs/${encodeURIComponent(org)}/repos?type=public&sort=updated&per_page=100&page=${page}`,
        authHeaders,
      );
      rawRepositories.push(...batch.filter((repository) =>
        !repository.private && repository.name !== '.github',
      ));
      if (batch.length < 100) break;
    }
  }

  const uniqueRepositories = [...new Map(
    rawRepositories.map((repository) => [repository.id, repository]),
  ).values()];

  return mapLimit(uniqueRepositories, 8, async (repository) => {
    let latestRelease = null;
    const releaseResponse = await fetchResponse(
      `https://api.github.com/repos/${repository.full_name}/releases/latest`,
      {
        headers: { authorization: `Bearer ${token}` },
      },
    );
    if (releaseResponse.status === 404) {
      latestRelease = null;
    } else if (!releaseResponse.ok) {
      throw new Error(`${releaseResponse.status} ${releaseResponse.statusText} fetching release for ${repository.full_name}.`);
    } else {
      latestRelease = (await releaseResponse.json()).tag_name ?? null;
    }

    return {
      id: repository.id,
      name: repository.name,
      fullName: repository.full_name,
      url: repository.html_url,
      description: repository.description,
      homepage: repository.homepage || null,
      language: repository.language,
      stars: repository.stargazers_count,
      topics: repository.topics ?? [],
      latestRelease,
      updatedAt: repository.updated_at,
      isFork: repository.fork,
    };
  });
}

async function mapLimit(values, limit, mapper) {
  const results = new Array(values.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(limit, values.length) }, async () => {
    while (nextIndex < values.length) {
      const index = nextIndex++;
      results[index] = await mapper(values[index], index);
    }
  });
  await Promise.all(workers);
  return results;
}

async function fetchNpmPackages(config, sourceErrors) {
  const search = await fetchJson(
    'https://registry.npmjs.org/-/v1/search?text=maintainer%3Aatacanymc&size=250',
  );
  const foundByMaintainer = search.objects
    .filter(({ package: item }) => item.maintainers?.some(
      (maintainer) => maintainer.username?.toLowerCase() === 'atacanymc' ||
        maintainer.name?.toLowerCase() === 'atacanymc',
    ))
    .map(({ package: item }) => item.name);
  const names = [...new Set([...config.npmPackages, ...foundByMaintainer])];

  return Promise.all(names.map(async (name) => {
    const metadata = await fetchJson(`https://registry.npmjs.org/${encodeURIComponent(name)}`);
    let monthlyDownloads = null;
    try {
      const downloads = await fetchJson(
        `https://api.npmjs.org/downloads/point/last-month/${encodeURIComponent(name)}`,
      );
      monthlyDownloads = Number.isFinite(downloads.downloads) ? downloads.downloads : null;
    } catch (error) {
      sourceErrors.push(`npm downloads unavailable for ${name}: ${error.message}`);
    }
    const curation = config.projects[slug(name)] ?? {};
    return {
      name,
      registry: 'npm',
      url: `https://www.npmjs.com/package/${encodeURIComponent(name)}`,
      version: metadata['dist-tags']?.latest ?? null,
      summary: metadata.description ?? null,
      monthlyDownloads,
      installCommand: `npm i ${name}`,
      category: curation.category ?? null,
      featured: curation.featured === true,
    };
  }));
}

async function fetchPypiPackages(config, sourceErrors) {
  return Promise.all(config.pypiPackages.map(async (name) => {
    const metadata = await fetchJson(`https://pypi.org/pypi/${encodeURIComponent(name)}/json`);
    const curation = config.projects[slug(name)] ?? {};
    let monthlyDownloads = null;
    try {
      const stats = await fetchJson(
        `https://pypistats.org/api/packages/${encodeURIComponent(name)}/recent?period=month`,
      );
      monthlyDownloads = Number.isFinite(stats.data?.last_month) ? stats.data.last_month : null;
    } catch (error) {
      sourceErrors.push(`PyPI downloads unavailable for ${name}: ${error.message}`);
    }
    return {
      name,
      registry: 'pypi',
      url: `https://pypi.org/project/${encodeURIComponent(name)}/`,
      version: metadata.info.version ?? null,
      summary: metadata.info.summary ?? null,
      monthlyDownloads,
      installCommand: `pip install ${name}`,
      category: curation.category ?? null,
      featured: curation.featured === true,
    };
  }));
}

function mergeRepositories(repositories, config) {
  return repositories.map((repository) => {
    const curation = config.projects[repository.fullName.toLowerCase()] ??
      config.projects[slug(repository.name)] ?? {};
    const hidden = config.hiddenRepositories.includes(repository.fullName.toLowerCase()) ||
      config.hiddenRepositories.includes(slug(repository.name)) ||
      (repository.isFork && curation.featured !== true);
    return {
      ...repository,
      category: clusterIds.has(curation.category) ? curation.category : null,
      featured: curation.featured === true,
      hidden,
      cover: config.media[slug(repository.name)]?.cover ?? null,
      video: config.media[slug(repository.name)]?.video ?? null,
    };
  }).sort((a, b) => a.name.localeCompare(b.name));
}

// Owner media in featured.json wins; otherwise use the repo's own GitHub social preview,
// downloaded once into public/og so the deployed site never calls GitHub at runtime.
async function attachPreviewImages(repositories) {
  const directory = resolve(root, 'public/og');
  await mkdir(directory, { recursive: true });
  await mapLimit(repositories.filter((r) => r.category && !r.hidden && !r.cover), 4, async (repository) => {
    const file = `${slug(repository.name)}.png`;
    const path = resolve(directory, file);
    try {
      await access(path);
    } catch {
      const response = await fetchResponse(
        `https://opengraph.githubassets.com/1/${repository.fullName}`,
        { headers: { accept: 'image/png' } },
      );
      if (!response.ok) {
        console.warn(`No preview image for ${repository.name}: ${response.status}`);
        return;
      }
      await writeFile(path, Buffer.from(await response.arrayBuffer()));
    }
    repository.cover = `/og/${file}`;
  });
}

async function main() {
  if (process.argv.includes('--validate')) {
    const data = JSON.parse(await readFile(portfolioPath, 'utf8'));
    validateData(data);
    console.log(`Validated ${data.repositories.length} repositories and ${data.packages.length} registry packages.`);
    return;
  }

  const config = JSON.parse(await readFile(featuredPath, 'utf8'));
  const token = process.env.GITHUB_TOKEN;
  const sourceErrors = [];
  const repositories = await fetchGithubRepositories(token, config.organizations ?? []);
  const [npm, pypi] = await Promise.all([
    fetchNpmPackages(config, sourceErrors),
    fetchPypiPackages(config, sourceErrors),
  ]);
  const homebrew = config.homebrew.map((item) => ({
    ...item,
    registry: 'homebrew',
    monthlyDownloads: null,
    installCommand: item.installCommand,
    featured: item.featured === true,
  }));
  const data = {
    generatedAt: new Date().toISOString(),
    repositories: mergeRepositories(repositories, config),
    packages: [...npm, ...pypi].sort((a, b) => a.name.localeCompare(b.name)),
    homebrew,
    sourceErrors: sourceErrors.sort(),
  };
  await attachPreviewImages(data.repositories);
  validateData(data);

  const previous = JSON.parse(await readFile(portfolioPath, 'utf8'));
  const contentWithoutTimestamp = ({ generatedAt, ...content }) => content;
  if (JSON.stringify(contentWithoutTimestamp(data)) ===
      JSON.stringify(contentWithoutTimestamp(previous))) {
    console.log('Portfolio data is unchanged; keeping the existing snapshot timestamp.');
    return;
  }

  const temporaryPath = `${portfolioPath}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, portfolioPath);
  console.log(
    `Synced ${data.repositories.length} repositories and ${data.packages.length} npm/PyPI packages.`,
  );
  for (const warning of sourceErrors) console.warn(warning);
}

main().catch((error) => {
  console.error(`Portfolio sync failed: ${error.message}`);
  process.exitCode = 1;
});
