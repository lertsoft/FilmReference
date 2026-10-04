"""Audit server HTML and first-party links against a running production preview.

python3 scripts/audit-seo.py http://127.0.0.1:4173 --output Docs/seo-audit/local.json
The sitemap supplies the page inventory; no JavaScript execution is required.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
from time import perf_counter
from urllib.error import HTTPError
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from urllib.robotparser import RobotFileParser
import xml.etree.ElementTree as ET


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.h1 = 0
        self.title = ''
        self.descriptions = []
        self.canonicals = []
        self.links = []
        self.assets = []
        self.images = []
        self.schemas = []
        self.robots = []
        self.in_title = self.in_schema = False
        self.script = ''
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'h1': self.h1 += 1
        if tag == 'title': self.in_title = True
        if tag == 'meta':
            if attrs.get('name') == 'description': self.descriptions.append(attrs.get('content', ''))
            if attrs.get('name') in ('robots', 'googlebot'): self.robots.append(attrs.get('content', ''))
        if tag == 'link':
            if attrs.get('rel') == 'canonical': self.canonicals.append(attrs.get('href', ''))
            elif attrs.get('href'): self.assets.append(attrs['href'])
        if tag == 'a' and attrs.get('href'): self.links.append(attrs['href'])
        if tag == 'img':
            self.images.append(attrs)
            self.assets.append(attrs.get('src', ''))
        if tag == 'script':
            if attrs.get('src'): self.assets.append(attrs['src'])
            if attrs.get('type') == 'application/ld+json':
                self.in_schema = True
                self.script = ''

    def handle_endtag(self, tag):
        if tag == 'title': self.in_title = False
        if tag == 'script' and self.in_schema:
            self.schemas.append(json.loads(self.script))
            self.in_schema = False

    def handle_data(self, data):
        if self.in_title: self.title += data
        if self.in_schema: self.script += data


def fetch(url, method='GET', headers=None):
    start = perf_counter()
    try:
        with build_opener(NoRedirect).open(Request(url, method=method, headers=headers or {}), timeout=30) as response:
            return response.status, response.headers, response.read(), (perf_counter() - start) * 1000
    except HTTPError as error:
        return error.code, error.headers, error.read(), (perf_counter() - start) * 1000


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('base', nargs='?', default='http://127.0.0.1:4173')
    parser.add_argument('--canonical-origin', default='https://filmreference.ron.nyc')
    parser.add_argument('--output')
    args = parser.parse_args()
    base, origin = args.base.rstrip('/'), args.canonical_origin.rstrip('/')
    failures = []

    def check(condition, message):
        if not condition: failures.append(message)

    status, headers, sitemap, _ = fetch(base + '/sitemap.xml')
    check(status == 200 and 'xml' in headers.get('Content-Type', ''), 'Sitemap must return XML with status 200')
    locations = [item.text for item in ET.fromstring(sitemap).iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
    check(len(locations) == len(set(locations)), 'Duplicate sitemap URLs')
    check(all(url.startswith(origin + '/') and not urlsplit(url).query for url in locations), 'Sitemap contains a noncanonical URL')
    paths = [urlsplit(url).path for url in locations]
    status, _, robots, _ = fetch(base + '/robots.txt')
    robot_parser = RobotFileParser()
    robot_parser.parse(robots.decode().splitlines())
    check(status == 200 and f'Sitemap: {origin}/sitemap.xml' in robots.decode(), 'Missing robots sitemap declaration')
    for path in paths:
        check(robot_parser.can_fetch('Googlebot', origin + path), f'Googlebot is blocked: {path}')

    pages, graph, asset_urls = {}, {}, set()
    for path in paths:
        status, headers, body, milliseconds = fetch(base + path)
        check(status == 200, f'{path}: status {status}, expected direct 200')
        page = Page(body.decode())
        graph[path] = set()
        pages[path] = {'title': page.title, 'description': page.descriptions, 'h1': page.h1, 'canonical': page.canonicals, 'responseMs': round(milliseconds, 1), 'htmlBytes': len(body)}
        check(page.h1 == 1, f'{path}: expected one server-rendered H1, got {page.h1}')
        check(bool(page.title), f'{path}: missing title')
        check(len(page.descriptions) == 1 and bool(page.descriptions[0]), f'{path}: missing or duplicate description')
        check(page.canonicals == [origin + path], f'{path}: wrong canonical {page.canonicals}')
        check('noindex' not in (' '.join(page.robots) + headers.get('X-Robots-Tag', '')).lower(), f'{path}: noindex')
        types = [schema.get('@type') for schema in page.schemas]
        if path != '/': check('BreadcrumbList' in types, f'{path}: missing breadcrumb schema')
        if path == '/about':
            faq = next((schema for schema in page.schemas if schema.get('@type') == 'FAQPage'), {})
            questions = faq.get('mainEntity', [])
            check(len(questions) == 4, 'FAQ schema must contain the visible questions')
            for question in questions:
                check(question['name'] in body.decode() and question['acceptedAnswer']['text'] in body.decode(), 'FAQ schema differs from visible answers')
        for image in page.images:
            check(bool(image.get('alt', '').strip()), f'{path}: image lacks alt text: {image.get("src")}')
            check(bool(image.get('width')) and bool(image.get('height')), f'{path}: image lacks intrinsic dimensions')
            check(image.get('src', '').endswith('.webp'), f'{path}: display image is not WebP')
        for target in page.links + page.assets:
            url = urlsplit(urljoin(base + path, target))
            if url.netloc not in (urlsplit(base).netloc, urlsplit(origin).netloc): continue
            local = base + url.path + ('?' + url.query if url.query else '')
            asset_urls.add(local)
            if target in page.links: graph[path].add(url.path)

    # Traverse from the homepage; self-links and isolated cycles do not count.
    reachable, pending = set(), ['/']
    while pending:
        path = pending.pop()
        if path in reachable: continue
        reachable.add(path)
        pending.extend(target for target in graph.get(path, set()) if target in graph and target not in reachable)
    check(set(paths).issubset(reachable), f'Orphan pages: {sorted(set(paths) - reachable)}')
    # Check filtered tools too: their metadata must consolidate onto the library.
    for query in ('?view=resolution', '?view=family', '?view=sources', '?q=kodak', '?supplements=1'):
        status, _, body, _ = fetch(base + '/research' + query)
        page = Page(body.decode())
        check(status == 200 and page.canonicals == [origin + '/research'] and page.h1 == 1, f'Broken research state: {query}')
    with ThreadPoolExecutor(max_workers=8) as pool:
        for url, result in zip(sorted(asset_urls), pool.map(lambda url: fetch(url, 'HEAD'), sorted(asset_urls))):
            check(result[0] == 200, f'Internal link/asset: {url} returned {result[0]}')
    for missing in ('/missing-page', '/research/films/not-a-film'):
        status, _, body, _ = fetch(base + missing)
        check(status == 404 and b'Page not found' in body, f'{missing}: must return a helpful real 404')
    for path in ('/about/', '/research/', '/research/films/kodak_gold_200/'):
        status, headers, _, _ = fetch(base + path)
        target = urljoin(base + path, headers.get('Location', ''))
        # Vite preview uses 307 for static pages; the Vercel adapter emits 308.
        check(status in (307, 308) and target == base + path.rstrip('/'), f'{path}: wrong slash redirect')
        check(fetch(target)[0] == 200, f'{path}: redirect chain')
    for old, replacement in (
        ('/datasheets/flic_elektra_100.pdf', '/research/films/flic_elektra_100'),
        ('/datasheets/santacolor_100.pdf', '/research/films/santacolor_100')
    ):
        status, headers, _, _ = fetch(base + old)
        check(status == 308 and headers.get('Location') == replacement, f'{old}: missing retired-document redirect')
        check(fetch(base + replacement)[0] == 200, f'{old}: retired-document redirect chain')
    status, _, body, _ = fetch(base + '/', headers={'Cookie': 'attribution-banner-dismissed=true'})
    check(status == 200 and b'class="attribution-banner"' not in body, 'Dismissed banner must be absent in server HTML')
    titles = [page['title'] for page in pages.values()]
    descriptions = [page['description'][0] for page in pages.values()]
    check(len(set(titles)) == len(titles), 'Duplicate page titles')
    check(len(set(descriptions)) == len(descriptions), 'Duplicate page descriptions')
    report = {'base': base, 'canonicalOrigin': origin, 'pageCount': len(paths), 'checkedInternalTargets': len(asset_urls), 'failures': failures, 'pages': pages}
    if args.output:
        destination = Path(args.output)
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({key: value for key, value in report.items() if key != 'pages'}, indent=2))
    raise SystemExit(bool(failures))


if __name__ == '__main__': main()
