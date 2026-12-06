export type ClusterId = 'agents' | 'serverless' | 'hardware' | 'ecosystem';

export type Repository = {
  id: number;
  name: string;
  fullName: string;
  url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  stars: number;
  topics: string[];
  latestRelease: string | null;
  updatedAt: string;
  isFork: boolean;
  category: ClusterId | null;
  featured: boolean;
  hidden: boolean;
  cover: string | null;
  video: string | null;
};

export type RegistryPackage = {
  name: string;
  registry: 'npm' | 'pypi' | 'homebrew';
  url: string;
  version: string | null;
  summary: string | null;
  monthlyDownloads: number | null;
  installCommand: string | null;
  category: ClusterId | null;
  featured: boolean;
};

export type PortfolioData = {
  generatedAt: string | null;
  repositories: Repository[];
  packages: RegistryPackage[];
  homebrew: RegistryPackage[];
  sourceErrors: string[];
};
