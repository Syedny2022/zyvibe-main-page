const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const rows = require('../content/verified-priority.json');

function readSchemas(html) {
  return [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .flatMap((match) => {
      const schema = JSON.parse(match[1]);
      return schema['@graph'] || [schema];
    });
}

function htmlFiles(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(fullPath) : entry.name.endsWith('.html') ? [fullPath] : [];
  });
}

assert.equal(rows.length, 10);
for (const row of rows) {
  const html = fs.readFileSync(`.next/server/app/use-cases/${row.slug}.html`, 'utf8');
  for (const term of ['Documentation checked', 'Last verified:', '2026-12-10', 'Best for:', 'Not for:', 'Copy badge HTML']) {
    assert.ok(html.includes(term), `${row.slug}: ${term}`);
  }
  assert.ok(html.includes(row.source));
  assert.ok(html.includes(`https://zyvibe.com/use-cases/${row.slug}`));
}

const home = fs.readFileSync('.next/server/app/index.html', 'utf8');
const homeSchemas = readSchemas(home);
assert.ok(homeSchemas.some((schema) => schema['@type'] === 'Organization'), 'homepage Organization schema');
const homeFaq = homeSchemas.find((schema) => schema['@type'] === 'FAQPage');
assert.ok(homeFaq, 'homepage FAQPage schema');
assert.equal(homeFaq.mainEntity.length, 4);
assert.ok(home.includes('<h2 id="what-is-zyvibe">What Is Zyvibe?</h2>'));
const visibleFaqSection = home.match(/<h3>Questions for solo developers<\/h3>([\s\S]*?)<\/section>/);
assert.ok(visibleFaqSection, 'visible homepage solo-developer FAQs');
const visibleFaq = [...visibleFaqSection[1].matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)]
  .map((match) => [match[1], match[2]]);
const schemaFaq = homeFaq.mainEntity.map((item) => [item.name, item.acceptedAnswer.text]);
assert.deepEqual(visibleFaq, schemaFaq, 'homepage visible FAQ text must match FAQPage JSON-LD 1:1');

const comparison = fs.readFileSync('.next/server/app/compare-harnesses.html', 'utf8');
const comparisonSchemas = readSchemas(comparison);
assert.equal(comparisonSchemas.find((schema) => schema['@type'] === 'ItemList').itemListElement.length, 10);
assert.ok(comparisonSchemas.some((schema) => schema['@type'] === 'BreadcrumbList'));
assert.ok(!comparisonSchemas.some((schema) => schema['@type'] === 'FAQPage'));
assert.ok(comparison.includes('<h2>Questions about agent costs</h2>'), 'comparison FAQs remain visible');

const workflow = fs.readFileSync('.next/server/app/use-cases/aider-git-repo-refactoring.html', 'utf8');
assert.ok(workflow.includes('<h2>Questions About This Workflow</h2>'));
assert.ok(workflow.includes('<link rel="canonical" href="https://zyvibe.com/use-cases/aider-git-repo-refactoring/"/>'));
assert.ok(readSchemas(workflow).some((schema) => schema['@type'] === 'BreadcrumbList'));
const relatedLinks = new Set([...workflow.matchAll(/href="(?:https:\/\/zyvibe\.com)?\/use-cases\/([^"/]+)\/?"/g)].map((match) => match[1]));
relatedLinks.delete('aider-git-repo-refactoring');
assert.ok(relatedLinks.size >= 3, 'workflow page includes at least three related workflow links');

const playbook = fs.readFileSync('.next/server/app/playbooks/keep-agent-memory-across-sessions.html', 'utf8');
assert.ok(playbook.includes('<h2>Questions About This Playbook</h2>'));
assert.ok(playbook.includes('<link rel="canonical" href="https://zyvibe.com/playbooks/keep-agent-memory-across-sessions/"/>'));
assert.ok(readSchemas(playbook).some((schema) => schema['@type'] === 'BreadcrumbList'));

const allHtml = htmlFiles('.next/server/app');
for (const file of allHtml) {
  if (file.replaceAll('\\', '/') === '.next/server/app/index.html') continue;
  const isNewCompareGuide = /[\\/]compare[\\/](agent-harnesses|browser-workflows|solo-builder-stacks)\.html$/.test(file);
  if (!isNewCompareGuide) assert.ok(!readSchemas(fs.readFileSync(file, 'utf8')).some((schema) => schema['@type'] === 'FAQPage'), `${file} must not have FAQPage schema`);
}

const sitemap = fs.readFileSync('.next/server/app/sitemap.xml.body', 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
assert.ok(urls.length > 100, 'sitemap contains directory, category, comparison, workflow, and playbook URLs');
assert.ok(urls.includes('https://zyvibe.com/compare-harnesses/'));
assert.ok(urls.includes('https://zyvibe.com/use-cases/aider-git-repo-refactoring/'));
assert.ok(urls.includes('https://zyvibe.com/goals/code-and-repo-automation/'));
assert.ok(urls.includes('https://zyvibe.com/agents/aider/'));
assert.ok(urls.includes('https://zyvibe.com/harnesses/terminal-cli/'));
assert.ok(urls.includes('https://zyvibe.com/playbooks/keep-agent-memory-across-sessions/'));
assert.ok(!sitemap.includes('manual-tests'));
for (const route of ['/ai-info/', '/compare/', '/compare/agent-harnesses/', '/compare/browser-workflows/', '/compare/solo-builder-stacks/']) {
  const entry = sitemap.slice(sitemap.indexOf(`<loc>https://zyvibe.com${route}</loc>`));
  assert.ok(entry.includes('2026-12-30'), `${route} has the required Last Verified date`);
}
assert.equal(new Set(urls).size, urls.length, 'sitemap URLs are unique');
for (const url of urls) {
  const route = new URL(url).pathname;
  const normalizedRoute = route.endsWith('/') && route !== '/' ? route.slice(0, -1) : route;
  const htmlPath = normalizedRoute === '/' ? '.next/server/app/index.html' : `.next/server/app${normalizedRoute}.html`;
  assert.ok(fs.existsSync(htmlPath), `sitemap URL must resolve to a built page: ${url}`);
}

console.log(`PASS: ${rows.length} enriched workflows, homepage Organization + 1:1 FAQ schema, inner FAQs without FAQPage, canonicals, related workflow links, and ${urls.length} live sitemap URLs.`);
