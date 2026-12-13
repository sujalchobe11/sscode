import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'
import AxeBuilder from '@axe-core/playwright'
import fs from 'node:fs/promises'

const base = 'https://sscode.pages.dev/'
const server = await preview({ preview: { host: '127.0.0.1', port: 4183, open: false } })
const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
try {
  const url = server.resolvedUrls.local[0]
  await page.goto(url, { waitUntil: 'networkidle' })
  const meta = await page.evaluate(() => {
    const one = selector => document.querySelector(selector)?.getAttribute('content') || document.querySelector(selector)?.getAttribute('href') || ''
    const schema = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)
    return {
      title: document.title,
      description: one('meta[name="description"]'),
      robots: one('meta[name="robots"]'),
      canonical: one('link[rel="canonical"]'),
      ogImage: one('meta[property="og:image"]'),
      ogWidth: one('meta[property="og:image:width"]'),
      ogHeight: one('meta[property="og:image:height"]'),
      twitter: one('meta[name="twitter:card"]'),
      manifest: one('link[rel="manifest"]'),
      h1: [...document.querySelectorAll('h1')].map(node => node.textContent.trim()),
      headings: [...document.querySelectorAll('main h1, main h2, main h3')].map(node => Number(node.tagName.slice(1))),
      images: [...document.images].filter(image => !image.alt && !image.closest('[aria-hidden="true"]')).length,
      links: [...document.querySelectorAll('a[target="_blank"]')].filter(link => !/noopener|noreferrer/.test(link.rel)).length,
      sections: [...document.querySelectorAll('main section')].filter(section => !section.getAttribute('aria-labelledby') && !section.getAttribute('aria-label')).length,
      faqVisible: document.querySelector('#questions')?.textContent || '',
      schema,
      graph: schema['@graph'],
    }
  })
  assert.match(meta.title, /^SS Code Hub \|/)
  assert.ok(meta.description.length >= 120 && meta.description.length <= 185, 'description length')
  assert.equal(meta.robots, 'index, follow, max-image-preview:large, max-snippet:-1')
  assert.equal(meta.canonical, base)
  assert.equal(meta.ogWidth, '1200')
  assert.equal(meta.ogHeight, '630')
  assert.equal(meta.twitter, 'summary_large_image')
  assert.match(meta.manifest, /^\.?\/?site\.webmanifest$/)
  assert.equal(meta.h1.length, 1)
  assert.match(meta.h1[0], /^SS Code Hub\s+— a custom web/)
  assert.equal(meta.images, 0)
  assert.equal(meta.links, 0)
  assert.equal(meta.sections, 0)
  assert.doesNotThrow(() => { for (let i = 1; i < meta.headings.length; i++) assert.ok(meta.headings[i] <= meta.headings[i - 1] + 1, `heading skip at ${i}`) })
  const nodes = meta.graph
  for (const type of ['Organization', 'WebSite', 'WebPage', 'ProfessionalService', 'FAQPage', 'BreadcrumbList', 'ItemList']) {
    assert.ok(nodes.some(node => node['@type'] === type), `missing ${type}`)
  }
  assert.equal(nodes.filter(node => node['@type'] === 'Person').length, 2)
  const faq = nodes.find(node => node['@type'] === 'FAQPage')
  assert.equal(faq.mainEntity.length, 7)
  for (const question of faq.mainEntity) {
    assert.ok(meta.faqVisible.includes(question.name), `missing visible FAQ question: ${question.name}`)
    assert.ok(meta.faqVisible.includes(question.acceptedAnswer.text.slice(0, 55)), `missing visible FAQ answer: ${question.name}`)
  }
  assert.ok(meta.faqVisible.split(/\s+/).length > 180, 'FAQ should contain substantive visible copy')
  const service = nodes.find(node => node['@type'] === 'ProfessionalService')
  assert.equal(service.hasOfferCatalog.itemListElement[0].price, '9999')
  assert.equal(service.founder.length, 2)
  const texts = (await page.locator('main').innerText()).toLowerCase()
  for (const phrase of ['swapnil shinde', 'rushikesh gavhane', 'flutter', 'razorpay', '99.99%', 'dbatu', 'navsacha']) {
    assert.ok(texts.includes(phrase), `page copy missing ${phrase}`)
  }
  await page.getByRole('tab', {name: /App Development/}).click()
  await page.locator('#questions').getByRole('button',{name:/What technologies/}).click()
  await page.locator('#questions').getByText(/Python with Gemini/).waitFor({ state: 'visible' })
  const liveFaq = await page.locator('#questions').innerText()
  assert.ok(liveFaq.includes('Python with Gemini'))
  const audit = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag21a', 'wcag22aa']).analyze()
  assert.deepEqual(audit.violations.map(v => [v.id, v.nodes.map(n => n.target)]), [])
  assert.deepEqual(errors, [])
  for (const file of ['og.jpg', 'og.png', 'robots.txt', 'sitemap.xml', 'site.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'])
    assert.ok((await fs.stat(new URL('../public/' + file, import.meta.url))).size > 30, `missing ${file}`)
  const robots = await fs.readFile(new URL('../public/robots.txt', import.meta.url), 'utf8')
  assert.match(robots, /Sitemap: https:\/\/sscode\.pages\.dev\/sitemap\.xml/)
  const sitemap = await fs.readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  assert.ok(sitemap.includes('<loc>https://sscode.pages.dev/</loc>'))
  console.log('SEO, FAQ schema, structure and accessibility checks passed')
} finally {
  await browser.close()
  server.httpServer.closeAllConnections?.()
  server.httpServer.close()
}
