// Read side of the marketplace. Every page gets its data through these functions,
// so replacing the sample data with Duddy's API means changing this file only.

import { apps } from "./data/apps";
import { developers } from "./data/developers";
import { categories } from "./data/categories";

function withRelations(app) {
  return {
    ...app,
    developer: developers.find((dev) => dev.slug === app.developer),
    category: categories.find((cat) => cat.slug === app.category),
  };
}

const catalogue = apps.map(withRelations);

export function getApps() {
  return catalogue;
}

export function getApp(slug) {
  return catalogue.find((app) => app.slug === slug) ?? null;
}

export function getCategories() {
  return categories.map((category) => ({
    ...category,
    count: catalogue.filter((app) => app.category.slug === category.slug).length,
  }));
}

export function getSponsoredApps() {
  return catalogue.filter((app) => app.sponsored);
}

export function getCharts() {
  const by = (key) => [...catalogue].sort((a, b) => b[key] - a[key]).slice(0, 9);
  return {
    trending: by("weeklyViews"),
    rated: [...catalogue]
      .sort((a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount)
      .slice(0, 9),
    fresh: getNewestApps(9),
  };
}

export function getCloneableApps() {
  return catalogue.filter((app) => app.allowClone).sort((a, b) => b.clones - a.clones);
}

export function getNewestApps(limit = 8) {
  return [...catalogue]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
}

export function getSimilarApps(app, limit = 4) {
  const sameCategory = catalogue.filter(
    (other) => other.slug !== app.slug && other.category.slug === app.category.slug,
  );
  const rest = catalogue
    .filter((other) => other.slug !== app.slug && !sameCategory.includes(other))
    .sort((a, b) => b.weeklyViews - a.weeklyViews);
  return [...sameCategory, ...rest].slice(0, limit);
}

function developerStats(developer) {
  const own = catalogue.filter((app) => app.developer.slug === developer.slug);
  const ratings = own.reduce((sum, app) => sum + app.ratingCount, 0);
  const weighted = own.reduce((sum, app) => sum + app.rating * app.ratingCount, 0);
  return {
    ...developer,
    apps: own,
    appCount: own.length,
    totalClones: own.reduce((sum, app) => sum + app.clones, 0),
    rating: ratings ? Math.round((weighted / ratings) * 10) / 10 : null,
  };
}

export function getDevelopers() {
  return developers
    .map(developerStats)
    .sort((a, b) => Number(b.premium) - Number(a.premium) || b.totalClones - a.totalClones);
}

export function getDeveloper(slug) {
  const developer = developers.find((dev) => dev.slug === slug);
  return developer ? developerStats(developer) : null;
}

export function getPremiumDevelopers() {
  return getDevelopers().filter((developer) => developer.premium);
}
