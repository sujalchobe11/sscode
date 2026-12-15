# Search engine indexing guide — SS Code Hub

Canonical site: **https://sscodehub.in/**

## Published crawl files

- XML sitemap: <https://sscodehub.in/sitemap.xml>
- Crawler rules: <https://sscodehub.in/robots.txt>

The sitemap is generated from `src/app/sitemap.ts`. It contains the canonical homepage and public routes from `src/lib/directory.ts`, and deliberately excludes `/admin`, `/intern-login`, and `/pay` because those routes are marked `noindex`. The robots file permits crawlers to fetch public pages, including the noindex directives on private/access pages. Do not disallow a page in `robots.txt` as a substitute for `noindex`: a crawler must be able to fetch the page to see its noindex rule. Robots rules are not access control; keep private content behind authentication.

The canonical host is the HTTPS, non-`www` domain. In webmaster tools, use `sscodehub.in` as a **Domain property** when available, or the exact URL prefix `https://sscodehub.in/`. Sitemap submissions must use the canonical URL above.

## 1. Google Search Console

1. Open [Google Search Console](https://search.google.com/search-console/) and sign in with the Google account that should own the property.
2. Add the **Domain** property `sscodehub.in` (recommended; it covers protocol and subdomain variants) or URL-prefix property `https://sscodehub.in/`.
3. For a Domain property, copy the TXT verification value Google gives you and add it to the domain's DNS records. Do not copy a sample value: use the unique value shown in your own Search Console account. Keep the record in place to retain verification.
4. Open **Sitemaps**, enter `https://sscodehub.in/sitemap.xml`, and submit. The same sitemap is already advertised in `robots.txt`; submission in Search Console additionally provides a processing report.
5. Use **URL inspection** on the homepage and a few important service pages. Check the live test, crawl access, selected canonical, and indexing state. Request indexing for a newly published or materially updated page when appropriate; this is a request, not a guarantee.
6. Review **Page indexing**, **Sitemaps**, and **Manual actions/Security issues** periodically. Resolve errors at the page or hosting level rather than repeatedly resubmitting the same sitemap.

This repository has a Google HTML verification artifact at `public/google09444769f48ef866.html`. It is retained, but only the account owner can confirm whether it matches the intended Search Console property. DNS TXT verification is the recommended durable method for a Domain property.

## 2. Bing Webmaster Tools (Bing, plus downstream discovery)

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/) and sign in.
2. If the Google property has been verified, choose the import option and select the `sscodehub.in` property. Otherwise add `https://sscodehub.in/` manually and complete one of Bing's offered ownership checks (DNS, HTML file, or meta tag).
3. In **Sitemaps**, submit `https://sscodehub.in/sitemap.xml` if it was not imported. Use **URL Inspection** for important URLs and review crawl/index reports.
4. Bing's IndexNow feature can notify participating search engines when pages are added, changed, or removed. It is not configured by this repository today. Only add it after generating a real key in an owner-controlled account and following the current IndexNow setup instructions; never use a placeholder key.

Bing's results also help discovery on search services that use Bing as a source. This does not guarantee placement in those services.

## 3. Yandex Webmaster

1. Open [Yandex Webmaster](https://webmaster.yandex.com/) and add `https://sscodehub.in/`.
2. Verify ownership using the DNS TXT record or an HTML file/tag generated for your account.
3. In **Indexing → Sitemap files**, add `https://sscodehub.in/sitemap.xml` and review file processing and crawl status.
4. Use **Reindex pages** for a small number of important changed pages when needed. Yandex's own guidance notes that submitting pages does not guarantee indexing.

## 4. Brave Search

Brave does not use this site's sitemap as an account submission workflow. Keep public pages crawlable and linked internally. To request a fetch of an important changed page, use Brave's [Submit URL](https://search.brave.com/submit-url) page. Check Brave Search later to see whether it appears; submission requests a fetch and does not guarantee inclusion or ranking.

## 5. DuckDuckGo and other crawlers

DuckDuckGo operates DuckDuckBot and says many traditional web links and images in its results come from Bing. There is no equivalent public Search Console sitemap report to manage in this project. Keep the site and sitemap available, avoid accidental blocks of DuckDuckBot, and use Bing Webmaster Tools as the practical webmaster workflow. Check DuckDuckGo search results directly; a Bing submission does not guarantee a DuckDuckGo result.

For audiences in China, Baidu has a separate, predominantly Chinese-language [Search Resource Platform](https://ziyuan.baidu.com/). Add and verify the canonical domain there, then use the sitemap or URL-submission options available to that verified site. Availability and account requirements are controlled by Baidu; setup is optional for a primarily India-focused site.

Other engines and crawlers can discover the XML sitemap from the `Sitemap:` line in `robots.txt` or by following site links. There is no universal “submit to every engine” console. Do not give credentials or verification codes to third-party submission services.

## 6. Before troubleshooting an unindexed URL

For an intended public page, check all of the following:

- It returns a successful public response and is not blocked by login, firewall, Cloudflare rules, or `robots.txt`.
- It is included in `https://sscodehub.in/sitemap.xml` and linked from another crawlable page.
- Its HTML does not contain `noindex`, and it has a self-referencing canonical using the `https://sscodehub.in/` host.
- The sitemap lists the final canonical URL, not a redirect, alias, preview hostname, or duplicate path.
- The page has useful, original text that is visible in the HTML/DOM and a distinct title and description.

For `/admin`, `/intern-login`, and `/pay`, `noindex` is intentional. Do not add them to the sitemap. Do not block them in `robots.txt`, because crawlers need access to read the noindex directive. These rules do not protect information that is otherwise publicly accessible.

**Important:** Sitemap submission, IndexNow, URL inspection requests, and webmaster verification are discovery/diagnostic tools. Search engines decide what to crawl, index, and rank; none of these steps guarantees indexing or ranking, and changes can take time.

## Official references

- [Google: Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: Search Console overview](https://developers.google.com/search/docs/monitor-debug/search-console-start)
- [Google: Block search indexing with `noindex`](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Bing Webmaster Tools: Add and verify a site](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)
- [Bing Webmaster Tools: Sitemaps](https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed)
- [Yandex: Add a sitemap](https://yandex.com/support/webmaster/en/indexing-options/sitemap)
- [Yandex: Verify site ownership](https://yandex.com/support/webmaster/en/service/rights.html)
- [DuckDuckGo: Sources of search results](https://duckduckgo.com/duckduckgo-help-pages/results/sources)
- [Brave Search: Submit URL](https://search.brave.com/submit-url)
