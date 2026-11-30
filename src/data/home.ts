// Shared data for the home-page mockups (src/pages/mockups). Everything comes from the existing
// project files and site data; nothing here adds or changes a fact.
import { getCollection, type CollectionEntry } from 'astro:content';
import { categoryLabels } from './site';

export type Project = CollectionEntry<'projects'>;

export async function loadProjects() {
  const all = (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
  return { all, featured: all.filter((p) => p.data.featured) };
}

/** The main call to action a project has, in the order the project page uses. */
export function primaryLink(p: Project) {
  const { links, demoLabel } = p.data;
  if (links.appStore) return { href: links.appStore, label: 'Get it on the App Store' };
  if (links.demo) return { href: links.demo, label: demoLabel ?? 'Try the live demo' };
  if (links.site) return { href: links.site, label: 'Visit the website' };
  if (links.repo) return { href: links.repo, label: 'View the code' };
  return undefined;
}

export const isLive = (p: Project) => p.data.status.startsWith('Live');
export const category = (p: Project) => categoryLabels[p.data.category];
