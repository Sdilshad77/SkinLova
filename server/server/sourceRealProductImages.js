// ==========================================
// Source REAL product images
// ------------------------------------------
// For every active product whose image is
// missing OR is one of OUR generated SVG
// placeholders, find a real photograph on
// the web, re-host it on Cloudinary (the
// app's own image host) and store the
// secure URL in MongoDB `images`.
//
// NOTES / LIMITS (read before using):
//  - No image-AI is used. This sources
//    real photographs from the open web.
//  - Source photos are NOT verified to be
//    licensed for commercial use, and this
//    environment cannot visually verify
//    that each photo matches the product.
//    Review results and replace with your
//    own licensed product photos. Nothing
//    is deleted from the database here.
//  - Distinct images are assigned to
//    distinct products.
//
// Usage (from server/):
//   node server/sourceRealProductImages.js
//   node server/sourceRealProductImages.js --all   (re-source every active product)
// ==========================================

import dns from "node:dns";
import { fileURLToPath } from "node:url";
import path from "node:path";

import dotenv from "dotenv";
import mongoose from "mongoose";

import Product from "./models/Product.js";
import cloudinary from "./config/cloudinary.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const RESOURCE_FOLDER = "skinlova/products";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

// Words to describe each category for better photo matching.
const CATEGORY_WORDS = {
  cleanser: "face cleanser foam wash product bottle",
  moisturizer: "moisturizer cream product jar tube",
  serum: "serum dropper bottle skincare",
  sunscreen: "sunscreen bottle tube SPF",
  toner: "toner spray dropper bottle skincare",
  "face-mask": "face mask skincare product",
  "eye-care": "eye cream serum packaging",
  "lip-care": "lip balm oil packaging",
  other: "skincare product packaging",
};

// A relevant query for specific named products (requirement examples + clarity).
const QUERY_OVERRIDES = [
  { match: /kojic acid/i, query: "kojic acid serum bottle skincare" },
  { match: /hydrating facial mist|facial mist/i, query: "facial mist spray bottle skincare" },
  { match: /lip mask oil/i, query: "lip oil packaging bottle" },
  { match: /vitamin c lip|lip balm/i, query: "vitamin c lip balm packaging" },
];

const GENERATED_SVG_MARKERS = [".svg"];

const isGeneratedPlaceholder = (url = "") =>
  GENERATED_SVG_MARKERS.some((m) => url.toLowerCase().endsWith(m)) || url.startsWith("data:");

// ---------- helpers ----------

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildQuery = (product) => {
  const override = QUERY_OVERRIDES.find((o) => o.match.test(product.name || ""));
  if (override) return override.query;
  const cat = CATEGORY_WORDS[product.category] || CATEGORY_WORDS.other;
  return `${product.name} ${cat} product photo`.replace(/\s+/g, " ").trim();
};

// Scrape candidate image URLs from Bing Images (no API key).
const findImageCandidates = async (query) => {
  const url =
    "https://www.bing.com/images/search?q=" +
    encodeURIComponent(query) +
    "&form=HDRSC2&first=1";
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) return [];
    const html = await res.text();
    const urls = [...html.matchAll(/murl&quot;:&quot;(https?:[^&]+)&quot;/g)].map((m) =>
      m[1].replace(/&amp;/g, "&")
    );
    // Filter out vector/animated/icon/logo-ish + duplicate results.
    const filtered = urls.filter((u) => {
      const l = u.toLowerCase();
      if (/\.(svg|gif|ico|bmp|tiff)(\?|$)/i.test(l)) return false;
      if (/(logo|icon|sprite|avatar|placeholder|emoji|badge|watermark)/i.test(l)) return false;
      return true;
    });
    return [...new Set(filtered)];
  } catch {
    return [];
  }
};

// Re-host a remote image on Cloudinary; returns result or null.
const rehostOnCloudinary = async (sourceUrl, publicIdHint) => {
  try {
    const result = await cloudinary.uploader.upload(sourceUrl, {
      folder: RESOURCE_FOLDER,
      resource_type: "image",
      public_id: publicIdHint,
      overwrite: true,
      invalidate: true,
      // Convert everything to a web-safe raster format; keep full image.
      format: "jpg",
      transformation: [{ quality: "auto:good" }],
    });

    const okFormat = ["jpg", "jpeg", "png", "webp"].includes(String(result.format).toLowerCase());
    const bigEnough = (result.width || 0) >= 300 && (result.height || 0) >= 300;
    if (!okFormat || !bigEnough) return null;

    return result;
  } catch {
    return null;
  }
};

// ---------- main ----------

const run = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is not set.");
    process.exit(1);
  }

  const reSourceAll = process.argv.includes("--all");

  try {
    try {
      await mongoose.connect(uri);
    } catch (firstError) {
      if (uri.startsWith("mongodb+srv://")) {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await mongoose.connect(uri);
      } else {
        throw firstError;
      }
    }
    console.log(`Connected to MongoDB (database: ${mongoose.connection.db.databaseName})`);

    const products = await Product.find({ isActive: true });
    const usedSourceUrls = new Set();

    // Pre-seed with already-used real image URLs so we don't reuse one image.
    for (const p of products) {
      for (const img of p.images || []) {
        if (img && !isGeneratedPlaceholder(img)) usedSourceUrls.add(img);
      }
    }

    let updated = 0;
    let skipped = 0;
    let failed = 0;

    for (const product of products) {
      const current = (product.images || []).filter(Boolean);
      const hasRealImage =
        current.length > 0 && current.every((u) => !isGeneratedPlaceholder(u));

      const needsWork =
        reSourceAll || current.length === 0 || current.some((u) => isGeneratedPlaceholder(u));

      if (!needsWork && hasRealImage) {
        skipped += 1;
        continue;
      }

      const query = buildQuery(product);
      const candidates = await findImageCandidates(query);
      const slug =
        "real-" +
        product.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 60);

      let hosted = null;
      let chosenSource = null;

      for (const candidate of candidates) {
        if (usedSourceUrls.has(candidate)) continue;
        hosted = await rehostOnCloudinary(candidate, slug);
        if (hosted) {
          chosenSource = candidate;
          break;
        }
      }

      if (!hosted) {
        failed += 1;
        console.log(`FAIL  ${product.name}  (query: "${query}")`);
        continue;
      }

      usedSourceUrls.add(chosenSource);

      // Keep existing real images, prepend the newly hosted real photo,
      // drop our generated SVG placeholders.
      const kept = current.filter((u) => !isGeneratedPlaceholder(u) && u !== hosted.secure_url);
      product.images = [hosted.secure_url, ...kept];
      await product.save();

      updated += 1;
      console.log(
        `IMG   ${product.name}\n      ${hosted.format} ${hosted.width}x${hosted.height} ${hosted.bytes}b\n      src: ${chosenSource.slice(0, 90)}\n      -> ${hosted.secure_url}`
      );
    }

    console.log("------------------------------------------");
    console.log(`Done. updated=${updated} skipped=${skipped} failed=${failed}`);
    console.log("IMPORTANT: source photos are from the open web; verify match + licensing; replace with your own licensed product photos.");
  } catch (error) {
    console.error("Failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
