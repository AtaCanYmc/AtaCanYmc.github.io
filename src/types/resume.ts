export type ResumeExperience = {
  id: string;
  company: string;
  position: string;
  location: string | null;
  date: string | null;
  url: string | null;
  summary: string[];
};

export type ResumeEducation = {
  id: string;
  institution: string;
  studyType: string | null;
  area: string | null;
  score: string | null;
  date: string | null;
  url: string | null;
  summary: string[];
};

export type ResumeDataSnapshot = {
  generatedAt: string | null;
  sourceUrl: string;
  experience: ResumeExperience[];
  education: ResumeEducation[];
  sourceErrors: string[];
};
