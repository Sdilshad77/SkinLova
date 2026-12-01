// ==========================================
// Seed Products
// ------------------------------------------
// Adds a curated SkinLova skincare catalog to
// the products collection. Idempotent: a
// product is skipped if a product with the
// same name + brand already exists (existing
// documents are never modified or deleted).
//
// Usage (from the server/ directory):
//   node server/seedProducts.js
//   npm run seed:products
//
// Optional overrides:
//   MONGO_URI=mongodb://127.0.0.1:27017/skinlova npm run seed:products
// ==========================================

import dns from "node:dns";
import { fileURLToPath } from "node:url";
import path from "node:path";

import dotenv from "dotenv";
import mongoose from "mongoose";

import Product from "./models/Product.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load server/.env regardless of the current working directory.
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const BRAND = "SkinLova";

// Curated skincare catalog.
// Categories: cleanser | moisturizer | serum | sunscreen | toner |
//             face-mask | eye-care | lip-care | other
// Skin types: oily | dry | combination | normal | sensitive
// Concerns:   acne | dark-spots | pigmentation | dryness | oiliness |
//             blackheads | whiteheads | wrinkles | fine-lines | dullness |
//             redness | large-pores | uneven-skin-tone
const SEED_PRODUCTS = [
  // ===================== CLEANSERS =====================
  {
    name: "Hydrating Gel Cleanser",
    brand: BRAND,
    description:
      "A gentle, non-foaming gel cleanser that lifts dirt and makeup without stripping moisture. Infused with hyaluronic acid and panthenol for a soft, comfortable finish.",
    category: "cleanser",
    price: 399,
    discountPrice: 349,
    stock: 50,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dullness"],
    ingredients: ["Aqua", "Glycerin", "Hyaluronic Acid", "Panthenol", "Aloe Barbadensis Leaf Juice", "Glucose"],
    suitableFor: "All skin types, including sensitive skin",
    isActive: true,
  },
  {
    name: "Cream Cleanser for Dry & Sensitive Skin",
    brand: BRAND,
    description:
      "A rich, melt-away cream cleanser that cleanses while replenishing the skin barrier. Fragrance-free and formulated for dry and sensitive skin.",
    category: "cleanser",
    price: 449,
    discountPrice: null,
    stock: 40,
    images: [],
    skinTypes: ["dry", "sensitive", "normal"],
    concerns: ["dryness", "redness"],
    ingredients: ["Aqua", "Cetearyl Alcohol", "Squalane", "Ceramide NP", "Glycerin", "Oat Extract"],
    suitableFor: "Dry & sensitive skin",
    isActive: true,
  },
  {
    name: "Foaming Face Wash for Oily Skin",
    brand: BRAND,
    description:
      "A lightweight foaming face wash that removes excess oil and impurities while keeping skin balanced. Features salicylic acid to help prevent breakouts.",
    category: "cleanser",
    price: 349,
    discountPrice: 299,
    stock: 60,
    images: [],
    skinTypes: ["oily", "combination"],
    concerns: ["oiliness", "blackheads", "acne"],
    ingredients: ["Aqua", "Sodium Laureth Sulfate", "Salicylic Acid", "Zinc PCA", "Aloe Vera", "Tea Tree Oil"],
    suitableFor: "Oily & combination skin prone to breakouts",
    isActive: true,
  },

  // ===================== TONERS =====================
  {
    name: "Hydrating Rose Water Toner",
    brand: BRAND,
    description:
      "A soothing, alcohol-free toner that balances pH and replenishes moisture. Pure rose water and glycerin refresh skin after cleansing.",
    category: "toner",
    price: 299,
    discountPrice: null,
    stock: 55,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dullness", "dryness"],
    ingredients: ["Rosa Damascena Flower Water", "Aqua", "Glycerin", "Allantoin"],
    suitableFor: "All skin types",
    isActive: true,
  },
  {
    name: "Pore-Refining BHA Toner",
    brand: BRAND,
    description:
      "An exfoliating toner with 2% salicylic acid (BHA) and niacinamide to help unclog pores, reduce shine and smooth skin texture.",
    category: "toner",
    price: 399,
    discountPrice: 349,
    stock: 45,
    images: [],
    skinTypes: ["oily", "combination"],
    concerns: ["blackheads", "large-pores", "oiliness", "acne"],
    ingredients: ["Aqua", "Salicylic Acid", "Niacinamide", "Witch Hazel", "Zinc PCA"],
    suitableFor: "Oily & combination skin with visible pores",
    isActive: true,
  },
  {
    name: "Calming Centella Toner",
    brand: BRAND,
    description:
      "A gentle toner with centella asiatica and panthenol that soothes irritation, strengthens the barrier and calms redness.",
    category: "toner",
    price: 349,
    discountPrice: null,
    stock: 50,
    images: [],
    skinTypes: ["dry", "sensitive"],
    concerns: ["redness", "acne", "dryness"],
    ingredients: ["Aqua", "Centella Asiatica Extract", "Panthenol", "Beta-Glucan", "Allantoin"],
    suitableFor: "Sensitive, reactive & acne-prone skin",
    isActive: true,
  },

  // ===================== SERUMS =====================
  {
    name: "Brightening Vitamin C Serum",
    brand: BRAND,
    description:
      "A potent 15% vitamin C serum with vitamin E and ferulic acid to brighten dull skin, even tone and protect against environmental stress.",
    category: "serum",
    price: 599,
    discountPrice: 499,
    stock: 40,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal"],
    concerns: ["dark-spots", "pigmentation", "dullness", "uneven-skin-tone"],
    ingredients: ["Ascorbic Acid", "Tocopherol", "Ferulic Acid", "Squalane", "Aqua"],
    suitableFor: "All skin types except very sensitive; use in the morning",
    isActive: true,
  },
  {
    name: "Niacinamide Pore-Minimizing Serum",
    brand: BRAND,
    description:
      "A lightweight serum with 10% niacinamide and zinc to help refine pores, regulate oil and brighten uneven tone.",
    category: "serum",
    price: 499,
    discountPrice: null,
    stock: 45,
    images: [],
    skinTypes: ["oily", "combination", "normal"],
    concerns: ["large-pores", "oiliness", "dark-spots", "uneven-skin-tone"],
    ingredients: ["Aqua", "Niacinamide", "Zinc PCA", "Hyaluronic Acid", "Propanediol"],
    suitableFor: "Oily & combination skin",
    isActive: true,
  },
  {
    name: "Hyaluronic Acid Hydrating Serum",
    brand: BRAND,
    description:
      "A multi-molecular-weight hyaluronic acid serum that delivers intense, long-lasting hydration without a sticky feel.",
    category: "serum",
    price: 449,
    discountPrice: 399,
    stock: 50,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dullness", "fine-lines"],
    ingredients: ["Aqua", "Sodium Hyaluronate", "Hyaluronic Acid", "Panthenol", "Glycerin"],
    suitableFor: "All skin types; apply on damp skin",
    isActive: true,
  },
  {
    name: "Retinol Anti-Aging Serum",
    brand: BRAND,
    description:
      "A night serum with 0.3% retinol and bakuchiol to help reduce fine lines and wrinkles, smooth texture and brighten skin. Not for use during pregnancy.",
    category: "serum",
    price: 699,
    discountPrice: null,
    stock: 35,
    images: [],
    skinTypes: ["dry", "normal", "combination"],
    concerns: ["wrinkles", "fine-lines", "dullness", "uneven-skin-tone"],
    ingredients: ["Retinol", "Bakuchiol", "Squalane", "Rosehip Seed Oil", "Tocopherol", "Aqua"],
    suitableFor: "Normal to dry skin; night use. Consult your doctor if pregnant or nursing",
    isActive: true,
  },
  {
    name: "Salicylic Acid Acne Spot Serum",
    brand: BRAND,
    description:
      "A targeted 2% salicylic acid serum that helps clear active breakouts, reduce blackheads and prevent future blemishes.",
    category: "serum",
    price: 399,
    discountPrice: null,
    stock: 55,
    images: [],
    skinTypes: ["oily", "combination"],
    concerns: ["acne", "blackheads", "oiliness", "whiteheads"],
    ingredients: ["Aqua", "Salicylic Acid", "Glycerin", "Niacinamide", "Allantoin"],
    suitableFor: "Oily & acne-prone skin",
    isActive: true,
  },
  {
    name: "Tea Tree + Neem Clarifying Serum",
    brand: BRAND,
    description:
      "An antibacterial botanical serum with tea tree oil and neem extract to help soothe breakouts and keep skin clear.",
    category: "serum",
    price: 449,
    discountPrice: 399,
    stock: 45,
    images: [],
    skinTypes: ["oily", "combination", "sensitive"],
    concerns: ["acne", "oiliness", "redness"],
    ingredients: ["Aqua", "Tea Tree Oil", "Azadirachta Indica (Neem) Extract", "Panthenol", "Glycerin"],
    suitableFor: "Acne-prone & oily skin",
    isActive: true,
  },

  // ===================== MOISTURIZERS =====================
  {
    name: "Daily Moisturizing Cream",
    brand: BRAND,
    description:
      "A rich, non-comedogenic daily moisturizer that restores hydration and strengthens the skin barrier for soft, supple skin.",
    category: "moisturizer",
    price: 449,
    discountPrice: null,
    stock: 60,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dullness"],
    ingredients: ["Aqua", "Glycerin", "Cetearyl Alcohol", "Shea Butter", "Squalane", "Ceramide NP"],
    suitableFor: "All skin types",
    isActive: true,
  },
  {
    name: "Oil-Free Gel Moisturizer",
    brand: BRAND,
    description:
      "A fast-absorbing, oil-free gel moisturizer that hydrates without clogging pores. Perfect for oily and acne-prone skin.",
    category: "moisturizer",
    price: 399,
    discountPrice: 349,
    stock: 55,
    images: [],
    skinTypes: ["oily", "combination"],
    concerns: ["oiliness", "acne"],
    ingredients: ["Aqua", "Glycerin", "Niacinamide", "Hyaluronic Acid", "Aloe Vera", "Propanediol"],
    suitableFor: "Oily & combination skin",
    isActive: true,
  },
  {
    name: "Rich Barrier Repair Cream",
    brand: BRAND,
    description:
      "An intensive cream with ceramides, niacinamide and squalane to rebuild a damaged barrier, relieve dryness and calm irritation.",
    category: "moisturizer",
    price: 549,
    discountPrice: null,
    stock: 40,
    images: [],
    skinTypes: ["dry", "sensitive"],
    concerns: ["dryness", "redness", "dullness"],
    ingredients: ["Aqua", "Ceramide NP", "Ceramide AP", "Ceramide EOP", "Niacinamide", "Squalane", "Shea Butter"],
    suitableFor: "Dry & sensitive skin",
    isActive: true,
  },
  {
    name: "Lightweight Hydrating Lotion",
    brand: BRAND,
    description:
      "A silky lotion that layers under makeup or sunscreen, delivering 24-hour hydration with a matte, comfortable finish.",
    category: "moisturizer",
    price: 349,
    discountPrice: null,
    stock: 50,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dullness"],
    ingredients: ["Aqua", "Glycerin", "Hyaluronic Acid", "Aloe Vera", "Allantoin"],
    suitableFor: "All skin types; ideal for everyday use",
    isActive: true,
  },

  // ===================== SUNSCREENS =====================
  {
    name: "SPF 50+ Gel Sunscreen",
    brand: BRAND,
    description:
      "A broad-spectrum SPF 50+ PA++++ gel sunscreen that shields against UVA/UVB rays with a weightless, non-sticky finish.",
    category: "sunscreen",
    price: 499,
    discountPrice: 449,
    stock: 80,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dark-spots", "pigmentation", "dullness", "uneven-skin-tone"],
    ingredients: ["Aqua", "Ethylhexyl Methoxycinnamate", "Butyl Methoxydibenzoylmethane", "Zinc Oxide", "Glycerin", "Niacinamide"],
    suitableFor: "All skin types; reapply every 2 hours",
    isActive: true,
  },
  {
    name: "Matte SPF 30 Sunscreen for Oily Skin",
    brand: BRAND,
    description:
      "A broad-spectrum SPF 30 sunscreen with a matte finish that controls shine and oil for oily and combination skin.",
    category: "sunscreen",
    price: 449,
    discountPrice: null,
    stock: 70,
    images: [],
    skinTypes: ["oily", "combination"],
    concerns: ["oiliness", "dullness"],
    ingredients: ["Aqua", "Homosalate", "Octisalate", "Zinc Oxide", "Kaolin", "Glycerin"],
    suitableFor: "Oily & combination skin",
    isActive: true,
  },
  {
    name: "Mineral SPF 40 Sunscreen for Sensitive Skin",
    brand: BRAND,
    description:
      "A 100% mineral, fragrance-free SPF 40 sunscreen with zinc oxide and titanium dioxide, gentle enough for sensitive and reactive skin.",
    category: "sunscreen",
    price: 549,
    discountPrice: null,
    stock: 45,
    images: [],
    skinTypes: ["dry", "sensitive", "normal"],
    concerns: ["redness", "dryness"],
    ingredients: ["Zinc Oxide", "Titanium Dioxide", "Aqua", "Squalane", "Shea Butter", "Ceramide NP"],
    suitableFor: "Sensitive & reactive skin",
    isActive: true,
  },

  // ===================== FACE MASKS =====================
  {
    name: "Hydrating Sheet Mask",
    brand: BRAND,
    description:
      "A bio-cellulose sheet mask infused with hyaluronic acid and panthenol for an instant hydration boost. Single-use, reusable sheet.",
    category: "face-mask",
    price: 149,
    discountPrice: null,
    stock: 100,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dullness"],
    ingredients: ["Aqua", "Sodium Hyaluronate", "Panthenol", "Glycerin", "Bio-Cellulose", "Allantoin"],
    suitableFor: "All skin types; use 2-3 times a week",
    isActive: true,
  },
  {
    name: "Charcoal Deep Cleansing Mask",
    brand: BRAND,
    description:
      "A pore-clearing clay mask with activated charcoal and kaolin that draws out impurities and controls excess oil.",
    category: "face-mask",
    price: 249,
    discountPrice: 199,
    stock: 60,
    images: [],
    skinTypes: ["oily", "combination"],
    concerns: ["blackheads", "large-pores", "oiliness"],
    ingredients: ["Aqua", "Kaolin", "Bentonite", "Charcoal Powder", "Salicylic Acid", "Glycerin"],
    suitableFor: "Oily & combination skin; use 1-2 times a week",
    isActive: true,
  },
  {
    name: "Brightening Vitamin C Clay Mask",
    brand: BRAND,
    description:
      "A weekly clay mask with vitamin C and niacinamide to brighten dull skin, even tone and gently clarify pores.",
    category: "face-mask",
    price: 299,
    discountPrice: null,
    stock: 50,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal"],
    concerns: ["dark-spots", "dullness", "uneven-skin-tone", "pigmentation"],
    ingredients: ["Aqua", "Kaolin", "Ascorbic Acid", "Niacinamide", "Glycerin", "Licorice Root Extract"],
    suitableFor: "All skin types except very sensitive",
    isActive: true,
  },

  // ===================== EYE CARE =====================
  {
    name: "Caffeine Eye Cream",
    brand: BRAND,
    description:
      "A rich eye cream with caffeine and peptides to depuff, reduce dark circles and smooth fine lines around the delicate eye area.",
    category: "eye-care",
    price: 499,
    discountPrice: 449,
    stock: 50,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dark-spots", "dullness", "wrinkles", "fine-lines"],
    ingredients: ["Caffeine", "Palmitoyl Tripeptide-1", "Palmitoyl Tetrapeptide-7", "Hyaluronic Acid", "Squalane", "Vitamin E"],
    suitableFor: "All skin types; apply in the morning and night",
    isActive: true,
  },
  {
    name: "Hydrating Eye Serum",
    brand: BRAND,
    description:
      "A lightweight, fragrance-free eye serum that moisturizes fine lines and calms dryness around the eyes.",
    category: "eye-care",
    price: 549,
    discountPrice: null,
    stock: 45,
    images: [],
    skinTypes: ["dry", "sensitive", "normal"],
    concerns: ["dryness", "fine-lines", "dullness"],
    ingredients: ["Aqua", "Sodium Hyaluronate", "Ceramide NP", "Squalane", "Panthenol", "Allantoin"],
    suitableFor: "Dry & sensitive skin",
    isActive: true,
  },

  // ===================== LIP CARE =====================
  {
    name: "Vitamin C Lip Brightening Balm",
    brand: BRAND,
    description:
      "A nourishing lip balm with vitamin C and hyaluronic acid to hydrate, plump and gently brighten dry, dark lips.",
    category: "lip-care",
    price: 199,
    discountPrice: null,
    stock: 90,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dark-spots", "dullness"],
    ingredients: ["Shea Butter", "Ascorbic Acid", "Sodium Hyaluronate", "Beeswax", "Coconut Oil", "Vitamin E"],
    suitableFor: "All skin types",
    isActive: true,
  },
  {
    name: "Hydrating Lip Mask Oil",
    brand: BRAND,
    description:
      "An overnight lip oil with jojoba, squalane and shea butter that intensely repairs dry, cracked lips while you sleep.",
    category: "lip-care",
    price: 249,
    discountPrice: null,
    stock: 80,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness"],
    ingredients: ["Jojoba Oil", "Squalane", "Shea Butter", "Almond Oil", "Vitamin E"],
    suitableFor: "All skin types; use at night",
    isActive: true,
  },

  // ===================== OTHER =====================
  {
    name: "Hydrating Facial Mist",
    brand: BRAND,
    description:
      "A refreshing facial mist with rose water and hyaluronic acid to rehydrate and refresh skin anytime, layered under or over makeup.",
    category: "other",
    price: 299,
    discountPrice: null,
    stock: 65,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal", "sensitive"],
    concerns: ["dryness", "dullness"],
    ingredients: ["Aqua", "Rosa Damascena Flower Water", "Sodium Hyaluronate", "Glycerin", "Allantoin"],
    suitableFor: "All skin types",
    isActive: true,
  },
  {
    name: "Kojic Acid Brightening Serum-Infused Mask",
    brand: BRAND,
    description:
      "A brightening treatment with kojic acid and niacinamide to help fade dark spots, even skin tone and soften discoloration.",
    category: "other",
    price: 399,
    discountPrice: 349,
    stock: 45,
    images: [],
    skinTypes: ["oily", "dry", "combination", "normal"],
    concerns: ["dark-spots", "pigmentation", "uneven-skin-tone", "dullness"],
    ingredients: ["Aqua", "Kojic Acid", "Niacinamide", "Glycerin", "Licorice Root Extract", "Alpha-Arbutin"],
    suitableFor: "All skin types except very sensitive; patch test first",
    isActive: true,
  },
];

const connectWithDnsFallback = async (uri) => {
  try {
    await mongoose.connect(uri);
  } catch (firstError) {
    // Some environments run a local DNS resolver that refuses SRV lookups
    // required by mongodb+srv:// URIs. Retry once with public resolvers.
    if (uri.startsWith("mongodb+srv://")) {
      try {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
        await mongoose.connect(uri);
        return;
      } catch {
        // fall through and throw the original error
      }
    }
    throw firstError;
  }
};

const run = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error("MONGO_URI is not set. Add it to server/.env or pass it in the environment.");
    process.exit(1);
  }

  try {
    await connectWithDnsFallback(uri);
    console.log(`Connected to MongoDB (database: ${mongoose.connection.db.databaseName})`);

    let added = 0;
    let skipped = 0;

    for (const product of SEED_PRODUCTS) {
      const existing = await Product.findOne({
        name: product.name,
        brand: product.brand,
      });

      if (existing) {
        skipped += 1;
        console.log(`SKIP  ${product.name} (already exists)`);
        continue;
      }

      await Product.create(product);
      added += 1;
      console.log(`ADD   ${product.name}`);
    }

    const totalActive = await Product.countDocuments({ isActive: true });

    console.log("------------------------------------------");
    console.log(`Seed complete. Added: ${added}, skipped (already existed): ${skipped}`);
    console.log(`Active products in database: ${totalActive}`);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
