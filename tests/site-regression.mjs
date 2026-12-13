import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";

const homepage = await readFile(new URL("../index.html", import.meta.url), "utf8");
const styles = await readFile(new URL("../css/style.css", import.meta.url), "utf8");
const script = await readFile(new URL("../js/script.js", import.meta.url), "utf8");
const preferredSourcesScript = await readFile(new URL("../js/preferred-sources.js", import.meta.url), "utf8");
const blogIndex = await readFile(new URL("../blog/index.html", import.meta.url), "utf8");
const blogScript = await readFile(new URL("../blog/blog.js", import.meta.url), "utf8");
const shermanOaksGuide = await readFile(new URL("../neighborhoods/sherman-oaks/index.html", import.meta.url), "utf8");
const studioCityGuide = await readFile(new URL("../neighborhoods/studio-city/index.html", import.meta.url), "utf8");
const shermanStudioComparison = await readFile(new URL("../neighborhoods/sherman-oaks-vs-studio-city/index.html", import.meta.url), "utf8");
const agentQuestionsPost = await readFile(
  new URL("../blog/questions-to-ask-your-real-estate-agent/index.html", import.meta.url),
  "utf8"
);
const moneyToBuyPost = await readFile(
  new URL("../blog/how-much-money-do-you-need-to-buy-a-house-in-los-angeles/index.html", import.meta.url),
  "utf8"
);
const commissionPost = await readFile(
  new URL("../blog/how-much-commission-does-a-real-estate-agent-make/index.html", import.meta.url),
  "utf8"
);
const commissionCalculator = await readFile(
  new URL("../blog/real-estate-commission-calculator/index.html", import.meta.url),
  "utf8"
);

function extract(pattern, label) {
  const match = homepage.match(pattern);
  assert.ok(match, `${label} is missing from index.html`);
  return match[1];
}

function includes(source, expected, label) {
  assert.ok(source.includes(expected), `${label} is missing: ${expected}`);
}

function excludes(source, unexpected, label) {
  assert.ok(!source.includes(unexpected), `${label} must not include: ${unexpected}`);
}

async function findHtmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if ([".git", "node_modules", ".netlify"].includes(entry.name) || /^CODEX-HANDOFF-.*-source\.html$/.test(entry.name)) continue;
    const path = new URL(`${entry.name}${entry.isDirectory() ? "/" : ""}`, directory);
    if (entry.isDirectory()) files.push(...await findHtmlFiles(path));
    if (entry.isFile() && entry.name.endsWith(".html")) files.push(path);
  }
  return files;
}

const primaryNav = extract(
  /(<nav class="site-nav"[\s\S]*?<\/nav>)/,
  "Primary navigation"
);
const footerLinks = extract(
  /<div class="footer-links">([\s\S]*?)<\/div>/,
  "Footer navigation"
);

for (const sectionId of [
  "about",
  "pathways",
  "stories",
  "julia-edit",
  "resources",
  "newsletter",
  "contact",
]) {
  includes(homepage, `id="${sectionId}"`, `Homepage section #${sectionId}`);
}

for (const [label, href] of [
  ["Stories", "#stories"],
  ["The Edit", "favorites/"],
  ["Guides", "guides/"],
  ["Newsletter", "newsletter/"],
  ["Blog", "blog/"],
  ["Contact", "#contact"],
]) {
  includes(primaryNav, `href="${href}"`, `${label} primary-navigation link`);
  includes(footerLinks, `href="${href}"`, `${label} footer link`);
}

for (const path of [
  "../blog/index.html",
  "../favorites/index.html",
  "../guides/index.html",
  "../newsletter/index.html",
]) {
  await access(new URL(path, import.meta.url));
}

includes(
  blogIndex,
  'href="how-much-money-do-you-need-to-buy-a-house-in-los-angeles/"',
  "LA purchase-money blog-index link"
);
includes(
  preferredSourcesScript,
  'var sourceUrl = "https://www.google.com/preferences/source?q=juliazonshine.com"',
  "Google Preferred Sources fallback link"
);
includes(
  preferredSourcesScript,
  'publisherScript.src = "https://news.google.com/swg/js/v1/publisher.js"',
  "Google Preferred Sources publisher library"
);
includes(
  preferredSourcesScript,
  'preferredSourceClient.addPreferredSource()',
  "Google Preferred Sources custom trigger"
);
includes(script, 'preferredSourcesFeature.src = "/js/preferred-sources.js?v=20260923"', "Global Preferred Sources loader");
includes(blogScript, 'preferredSourcesFeature.src = "/js/preferred-sources.js?v=20260923"', "Blog Preferred Sources loader");
includes(preferredSourcesScript, 'document.body.classList.contains("home-page")', "Homepage Preferred Sources placement");
includes(preferredSourcesScript, 'document.body.classList.contains("newsletter-index-page")', "Newsletter Preferred Sources placement");
includes(preferredSourcesScript, 'footer .footer-links', "Footer Preferred Sources placement");

for (const source of [shermanOaksGuide, studioCityGuide]) {
  includes(source, 'href="../sherman-oaks-vs-studio-city/"', "Neighborhood-guide comparison link");
  includes(source, 'class="comparison-teaser"', "Neighborhood-guide comparison callout");
  includes(source, 'class="comparison-teaser-question"', "Neighborhood-guide comparison question");
}
includes(shermanStudioComparison, "<h1>Sherman Oaks <span>vs</span> Studio City</h1>", "Comparison-page H1");
includes(shermanStudioComparison, '<table>', "Semantic comparison table");
includes(shermanStudioComparison, 'href="../sherman-oaks/"', "Comparison link to Sherman Oaks guide");
includes(shermanStudioComparison, 'href="../studio-city/"', "Comparison link to Studio City guide");
assert.ok(
  blogIndex.indexOf('href="how-much-money-do-you-need-to-buy-a-house-in-los-angeles/"') <
    blogIndex.indexOf('href="questions-to-ask-your-real-estate-agent/"'),
  "Newest LA purchase-money post must appear first on the blog index"
);
includes(
  blogIndex,
  'href="questions-to-ask-your-real-estate-agent/"',
  "Agent questions blog-index link"
);
assert.ok(
  blogIndex.indexOf('href="questions-to-ask-your-real-estate-agent/"') <
    blogIndex.indexOf('href="homeowners-insurance-los-angeles-2026/"'),
  "Newest agent questions post must appear first on the blog index"
);
for (const href of [
  "../how-much-commission-does-a-real-estate-agent-make/",
  "../../neighborhoods/pasadena/",
  "../../#stories",
]) {
  includes(agentQuestionsPost, `href="${href}"`, `Agent questions internal link ${href}`);
}
includes(
  commissionPost,
  'href="../questions-to-ask-your-real-estate-agent/"',
  "Commission article reciprocal agent-questions link"
);
includes(
  blogIndex,
  'href="real-estate-commission-calculator/"',
  "Commission-calculator blog-index link"
);
assert.ok(
  blogIndex.indexOf('href="real-estate-commission-calculator/"') <
    blogIndex.indexOf('href="how-much-money-do-you-need-to-buy-a-house-in-los-angeles/"'),
  "Newest commission calculator must appear first on the blog index"
);
includes(
  commissionPost,
  'href="../real-estate-commission-calculator/"',
  "Commission article link to commission calculator"
);
includes(
  commissionCalculator,
  'href="../how-much-commission-does-a-real-estate-agent-make/"',
  "Commission calculator link to deeper commission article"
);
for (const amount of ["$2,500", "$5,000", "$7,500", "$17,500", "$25,000", "$37,500", "$50,000", "$75,000"]) {
  includes(commissionCalculator, amount, `Commission calculator static reference amount ${amount}`);
}
for (const href of [
  "../questions-to-ask-your-real-estate-agent/",
  "../homeowners-insurance-los-angeles-2026/",
  "../../guides/#local-guides",
  "../../#contact",
]) {
  includes(moneyToBuyPost, `href="${href}"`, `LA purchase-money internal link ${href}`);
}
includes(
  agentQuestionsPost,
  'href="../how-much-money-do-you-need-to-buy-a-house-in-los-angeles/"',
  "Agent questions reciprocal LA purchase-money link"
);

assert.equal(
  (homepage.match(/class="story-more-button"/g) || []).length,
  5,
  "Homepage must retain all five story expand controls"
);
assert.equal(
  (homepage.match(/class="story-more-label">Read More</g) || []).length,
  5,
  "Every homepage story must begin with a Read More control"
);
includes(
  styles,
  ".story-copy.is-collapsible .story-more-button",
  "Condensed story styling"
);
includes(
  styles,
  '.story-more-button[aria-expanded="false"] + .story-continuation',
  "Collapsed story continuation styling"
);
includes(script, 'document.querySelectorAll(".story-more-button")', "Story disclosure behavior");
includes(script, 'isExpanded ? "Read More" : "Show Less"', "Story disclosure labels");

const listingGuideDestinations = {
  "1801-baxter-st": "../../neighborhoods/silver-lake/",
  "2563-nichols-canyon-rd": "../../guides/#local-guides",
  "2449-panorama-ter": "../../neighborhoods/silver-lake/",
  "2376-canyon-dr": "../../neighborhoods/los-feliz/",
  "2560-micheltorena-st": "../../neighborhoods/silver-lake/",
  "3585-military": "../../guides/#local-guides",
  "1200-olancha-dr": "../../guides/#local-guides",
  "2753-nichols-canyon-rd": "../../guides/#local-guides",
  "4301-manson-ave": "../../neighborhoods/woodland-hills/",
  "2351-canyon-dr": "../../neighborhoods/los-feliz/",
  "954-hillside-ter": "../../neighborhoods/pasadena/",
  "7728-woodrow-wilson-dr": "../../neighborhoods/west-hollywood/",
  "402-s-las-palmas-ave": "../../neighborhoods/hancock-park/",
  "2165-ponet-dr": "../../neighborhoods/los-feliz/",
  "5730-cazaux-dr": "../../neighborhoods/los-feliz/",
  "1811-micheltorena-st": "../../neighborhoods/silver-lake/",
  "3895-fredonia-dr": "../../neighborhoods/studio-city/",
  "2276-moreno-dr": "../../neighborhoods/silver-lake/",
  "1190-n-wilson-ave": "../../neighborhoods/pasadena/",
  "2666-aberdeen-ave": "../../neighborhoods/los-feliz/",
  "485-madeline-dr": "../../neighborhoods/pasadena/",
  "3627-cody-rd": "../../neighborhoods/sherman-oaks/",
  "1395-inverness-dr": "../../neighborhoods/pasadena/",
  "2414-4th-ave": "../../guides/#local-guides",
  "19950-collier-st": "../../neighborhoods/woodland-hills/",
  "232-la-follette-dr": "../../neighborhoods/highland-park/",
  "2383-loma-vista-pl": "../../neighborhoods/silver-lake/",
};
const obsessionList = JSON.parse(
  await readFile(new URL("../data/obsession-list.json", import.meta.url), "utf8")
);

assert.deepEqual(
  obsessionList.filter(({ status }) => status !== "cancelled").map(({ slug }) => slug).sort(),
  Object.keys(listingGuideDestinations).sort(),
  "Every Zonshine Edit listing must have a verified guide destination"
);

for (const [slug, guideHref] of Object.entries(listingGuideDestinations)) {
  const listing = await readFile(
    new URL(`../favorites/${slug}/index.html`, import.meta.url),
    "utf8"
  );
  const topNavigation = listing.match(
    /<nav class="obsession-detail-nav"[\s\S]*?<\/nav>/
  );
  const closingActions = listing.match(
    /<div class="obsession-cta-actions">[\s\S]*?<\/div>/
  );

  assert.ok(topNavigation, `${slug} is missing its top listing navigation`);
  assert.ok(closingActions, `${slug} is missing its closing listing actions`);
  includes(topNavigation[0], `href="${guideHref}"`, `${slug} top guide link`);
  includes(closingActions[0], `href="${guideHref}"`, `${slug} bottom guide link`);

  const neighborhoodMatch = guideHref.match(/^\.\.\/\.\.\/neighborhoods\/([^/]+)\/$/);
  if (neighborhoodMatch) {
    const guide = await readFile(
      new URL(`../neighborhoods/${neighborhoodMatch[1]}/index.html`, import.meta.url),
      "utf8"
    );
    includes(
      guide,
      `href="../../favorites/${slug}/"`,
      `${slug} neighborhood-guide backlink`
    );
  }
}

for (const neighborhood of ["hancock-park", "silver-lake", "pasadena", "los-feliz", "sherman-oaks", "studio-city", "woodland-hills", "highland-park", "west-hollywood"]) {
  await access(new URL(`../neighborhoods/${neighborhood}/index.html`, import.meta.url));
}

for (const neighborhood of ["hancock-park", "silver-lake", "pasadena", "los-feliz", "sherman-oaks", "studio-city", "woodland-hills", "highland-park"]) {
  const guide = await readFile(
    new URL(`../neighborhoods/${neighborhood}/index.html`, import.meta.url),
    "utf8"
  );
  includes(guide, 'href="../west-hollywood/"', `${neighborhood} nearby West Hollywood link`);
}

const goodPlaceGuideTitles = {
  "hancock-park": "Is Hancock Park a good place to live?",
  "silver-lake": "Is Silver Lake a good place to live?",
  "los-feliz": "Is Los Feliz a good place to live?",
  "sherman-oaks": "Is Sherman Oaks a good place to live?",
  pasadena: "Is Pasadena a good place to live?",
  "studio-city": "Is Studio City a good place to live?",
  "woodland-hills": "Is Woodland Hills a good place to live?",
  "highland-park": "Is Highland Park a good place to live?",
  "west-hollywood": "Is West Hollywood a good place to live?",
};

for (const [neighborhood, title] of Object.entries(goodPlaceGuideTitles)) {
  const guide = await readFile(
    new URL(`../neighborhoods/${neighborhood}/index.html`, import.meta.url),
    "utf8"
  );
  const heroStart = guide.indexOf('<header class="simple-guide-hero">');
  const heroEnd = guide.indexOf("</header>", heroStart);
  const goodPlaceSection = guide.indexOf('<section class="simple-good-place"');
  const introSection = guide.indexOf('<section class="simple-guide-intro"');

  includes(guide, `<h2 id="good-place-title">${title}</h2>`, `${neighborhood} good-place heading`);
  assert.ok(
    heroStart >= 0 && heroEnd < goodPlaceSection && goodPlaceSection < introSection,
    `${neighborhood} good-place section must sit directly between the hero and intro`
  );
}

includes(
  await readFile(new URL("../guides/index.html", import.meta.url), "utf8"),
  'id="local-guides"',
  "Local Guides fallback destination"
);

const guidesIndex = await readFile(new URL("../guides/index.html", import.meta.url), "utf8");
const completeGuidesSection = guidesIndex.slice(
  guidesIndex.indexOf('<section class="guide-category" id="buy-or-sell">'),
  guidesIndex.indexOf('<section class="guide-category guide-category-tint" id="local-guides">')
);
const completeGuideOrder = [
  "los-angeles-seller-guide.png",
  "los-angeles-buyer-guide.png",
  "los-angeles-relocation-guide.png",
  'id="the-power-was-never-the-rate"',
].map((marker) => completeGuidesSection.indexOf(marker));
assert.ok(
  completeGuideOrder.every((position) => position >= 0) &&
    completeGuideOrder.every((position, index) => index === 0 || position > completeGuideOrder[index - 1]),
  "Complete guides must remain first in seller, buyer, relocation order before one-page field guides"
);
const insurancePost = await readFile(
  new URL("../blog/homeowners-insurance-los-angeles-2026/index.html", import.meta.url),
  "utf8"
);
for (const asset of [
  "../freebies/pdfs/know-the-real-number-not-the-average.pdf",
  "../images/freebies/know-the-real-number-not-the-average.png",
  "../freebies/pdfs/the-power-was-never-the-rate.pdf",
  "../images/freebies/the-power-was-never-the-rate.png",
]) {
  await access(new URL(asset, import.meta.url));
}
for (const expected of [
  'id="know-the-real-number"',
  'href="../freebies/pdfs/know-the-real-number-not-the-average.pdf"',
  'src="../images/freebies/know-the-real-number-not-the-average.png"',
]) {
  includes(guidesIndex, expected, "Know the Real Number guide-library entry");
}
includes(
  insurancePost,
  'href="../../guides/#know-the-real-number"',
  "Insurance article link to Know the Real Number guide"
);
const woodlandGuide = await readFile(
  new URL("../neighborhoods/woodland-hills/index.html", import.meta.url),
  "utf8"
);
const highlandParkGuide = await readFile(
  new URL("../neighborhoods/highland-park/index.html", import.meta.url),
  "utf8"
);
includes(guidesIndex, 'href="../neighborhoods/woodland-hills/"', "Woodland Hills guide-index link");
includes(guidesIndex, 'href="../neighborhoods/highland-park/"', "Highland Park guide-index link");
includes(guidesIndex, 'href="../neighborhoods/hancock-park/"', "Hancock Park guide-index link");
includes(guidesIndex, 'href="../neighborhoods/west-hollywood/"', "West Hollywood guide-index link");
includes(homepage, 'href="neighborhoods/woodland-hills/"', "Homepage relocation-story guide link");
includes(woodlandGuide, 'href="../../favorites/19950-collier-st/"', "Woodland Hills listing link");
includes(highlandParkGuide, 'href="../../favorites/232-la-follette-dr/"', "Highland Park listing link");
includes(
  await readFile(new URL("../neighborhoods/west-hollywood/index.html", import.meta.url), "utf8"),
  'href="../../favorites/7728-woodrow-wilson-dr/"',
  "West Hollywood listing link"
);
includes(
  await readFile(new URL("../favorites/index.html", import.meta.url), "utf8"),
  'href="7728-woodrow-wilson-dr/"',
  "Zonshine Edit No. 017 card link"
);
includes(
  await readFile(new URL("../favorites/index.html", import.meta.url), "utf8"),
  'href="19950-collier-st/"',
  "Zonshine Edit No. 010 card link"
);
includes(
  await readFile(new URL("../favorites/index.html", import.meta.url), "utf8"),
  'href="232-la-follette-dr/"',
  "Zonshine Edit No. 011 card link"
);

includes(script, "function startTestimonialAutoplay()", "Testimonial autoplay behavior");
includes(script, "testimonialPause.addEventListener", "Testimonial pause control");
excludes(
  script,
  'testimonialCarousel.addEventListener("mouseenter"',
  "Testimonial autoplay while the pointer rests over the carousel"
);
excludes(
  script,
  'testimonialCarousel.addEventListener("focusin"',
  "Testimonial autoplay after manual navigation"
);

for (const fontAsset of [
  "../assets/fonts/raleway-latin.woff2",
  "../assets/fonts/karla-latin.woff2",
  "../assets/fonts/lora-latin.woff2",
  "../assets/fonts/lora-latin-italic.woff2",
]) {
  await access(new URL(fontAsset, import.meta.url));
}
for (const page of await findHtmlFiles(new URL("../", import.meta.url))) {
  excludes(await readFile(page, "utf8"), "fonts.googleapis.com", `Remote Google Fonts in ${page.pathname}`);
  excludes(await readFile(page, "utf8"), "fonts.gstatic.com", `Remote Google Fonts in ${page.pathname}`);
}

console.log("Site regression contract passed: permanent sections, guide routes, and testimonial autoplay are intact.");
