import type { APIRoute } from 'astro';
import { clusters } from '../clusters';
import portfolio from '../data/portfolio.json';
import type { RegistryPackage, Repository } from '../types/portfolio';

const repositories = (portfolio.repositories as Repository[]).filter((repository) => !repository.hidden);
const packages = [...portfolio.packages, ...portfolio.homebrew] as RegistryPackage[];

function entry(name: string, url: string, detail: string | null) {
  const text = detail?.replace(/\s+/g, ' ').trim();
  return `- [${name}](${url})${text ? `: ${text}` : ''}`;
}

export const GET: APIRoute = ({ site }) => {
  const sections = [
    `# Ata Can Yaymacı

> Open-source software, autonomous agents, serverless products, and hardware bridges by Ata Can Yaymacı.

- Website: ${site!.href}
- GitHub: https://github.com/AtaCanYmc`,
    ...clusters.map((cluster) => [
      `## ${cluster.label}\n`,
      ...repositories
        .filter((repository) => repository.category === cluster.id)
        .map((repository) => entry(repository.name, repository.url, repository.description)),
    ].join('\n')),
    [
      '## Packages\n',
      ...packages.map((item) => entry(
        `${item.name} (${item.registry})`,
        item.url,
        [item.summary, item.installCommand && `Install: \`${item.installCommand}\``].filter(Boolean).join(' '),
      )),
    ].join('\n'),
  ];
  return new Response(`${sections.join('\n\n')}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
