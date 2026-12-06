import { createHash } from "node:crypto";

const NAMED_ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

const SHANGHAI_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const SHANGHAI_DATETIME = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const ENGLISH_MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

export function decodeHtmlEntities(text) {
  if (!text) return "";
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : _;
    })
    .replace(/&([a-z]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

export function htmlToText(html, limit = 6000) {
  if (!html) return "";
  const text = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(?:br|\/p|\/div|\/li|\/h[1-6]|\/tr)[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return decodeHtmlEntities(text).slice(0, limit).trim();
}

const TRACKING_PARAMS = new Set([
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
  "ref",
  "ref_src",
  "source",
  "spm",
]);

export function normalizeUrl(input) {
  if (!input) return "";
  try {
    const url = new URL(String(input).trim());
    url.hash = "";
    url.hostname = url.hostname.toLowerCase();
    for (const key of [...url.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_") || TRACKING_PARAMS.has(key.toLowerCase())) {
        url.searchParams.delete(key);
      }
    }
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    return `${url.origin}${pathname}${url.search}`;
  } catch {
    return String(input).trim();
  }
}

export function parseDate(value) {
  if (!value) return "";
  const input = String(value).trim();
  if (!input) return "";

  const english = input.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})$/);
  if (english) {
    const month = ENGLISH_MONTHS[english[1].slice(0, 3).toLowerCase()];
    if (month !== undefined) {
      const day = Number(english[2]);
      const year = Number(english[3]);
      if (day >= 1 && day <= 31) {
        return new Date(Date.UTC(year, month, day)).toISOString();
      }
    }
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString();
}

export function formatShanghaiDate(date) {
  return SHANGHAI_DATE.format(date);
}

export function formatShanghaiIso(date) {
  const local = SHANGHAI_DATETIME.format(date);
  return `${local.replace(" ", "T")}+08:00`;
}

export function computeWindow({ date, previousEdition, now = new Date() }) {
  const today = formatShanghaiDate(now);
  const windowEnd =
    date === today
      ? formatShanghaiIso(now)
      : `${date}T23:59:00+08:00`;

  const endMs = new Date(windowEnd).getTime();
  let startMs;
  if (previousEdition?.windowEnd) {
    startMs = new Date(previousEdition.windowEnd).getTime() - 6 * 60 * 60 * 1000;
  } else {
    startMs = endMs - 7 * 24 * 60 * 60 * 1000;
  }

  const maxSpan = 14 * 24 * 60 * 60 * 1000;
  if (endMs - startMs > maxSpan) startMs = endMs - maxSpan;

  return {
    windowStart: formatShanghaiIso(new Date(startMs)),
    windowEnd,
  };
}

export function stableId(...parts) {
  return createHash("sha1")
    .update(parts.join("\u0000"))
    .digest("hex")
    .slice(0, 10);
}

export function slugify(input, maxLength = 40) {
  return String(input ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}
