import { z } from "zod";

/* ─────────────────────────────────────────────────────────────
   «مرسم كُن» creative doctrine.
   The user never writes a prompt. They give a product photo and
   (optionally) brand files. This doctrine turns that into a
   director's brief, a shot list, and production-grade prompts.
   ───────────────────────────────────────────────────────────── */

export const SECTORS = {
  perfume: "عطور ودهن عود",
  cafe: "مقاهي ومحامص",
  restaurant: "مطاعم وحلويات",
  beauty: "عناية وتجميل",
  fashion: "أزياء وعبايات",
  jewelry: "مجوهرات وساعات",
  food: "منتجات غذائية معبأة",
  tech: "إلكترونيات وأجهزة",
  home: "أثاث وديكور",
  other: "قطاع آخر",
} as const;

export const GOALS = {
  launch: "إطلاق منتج جديد بتشويق",
  studio: "جلسة تصوير استوديو",
  ugc: "محتوى UGC واقعي",
  season: "حملة موسمية",
  always: "محتوى شهري ثابت",
  catalog: "كتالوج المتجر لكل قطعة",
} as const;

export type Sector = keyof typeof SECTORS;
export type Goal = keyof typeof GOALS;

const SECTOR_PLAYBOOK: Record<Sector, string> = {
  perfume: `Smell cannot cross a screen, so every frame translates a NOTE into material, temperature, texture, motion and light.
Map: oud -> charred agarwood, smoke curling in a beam, dark lacquer; rose -> velvet petals, dew, blush silk; amber/vanilla -> warm resin, honey light, slow pour;
musk -> skin-soft linen, diffused window light; citrus/bergamot -> cold mist, cut peel spray frozen mid-air, high-key light; leather -> worn saddle grain, brass;
marine -> wet basalt, spray, steel-blue rim light; saffron -> crimson threads on brass, golden dust.
Hero moves: slow orbit under 30 degrees, liquid catching a hard rim light, atomizer mist frozen at 1/8000s, bottle rising from smoke or sand, cap set down in macro.
Gulf luxury cues done tastefully: majlis shadows, mashrabiya light patterns, desert dusk, black stone, brass, never cliche camels or generic gold glitter.`,
  cafe: `Sell the ritual and the steam. Macro crema, latte art forming, slow pour in backlight, beans tumbling in slow motion, V60 bloom, ice cracking in cold brew,
morning window light on a wooden bar, hands of a barista. Saudi cafe culture: specialty coffee, dallah and finjan for Saudi coffee with dates, evening lantern light.`,
  restaurant: `Appetite appeal first: steam, sizzle, cheese pull, sauce drizzle in slow motion, crisp textures, glossy glaze, top-down family table spreads (Saudi sharing culture),
hard side light for texture, shallow depth of field, fresh ingredient flying shots.`,
  beauty: `Texture is the hero: cream swatches, serum drops, gel ripples, water splashes, skin with real texture (no plastic skin), soft clean daylight, pastel or brand-color sets,
ingredient stills (botanicals, minerals). Results told through light and texture, never before/after medical claims.`,
  fashion: `Fabric movement and silhouette: wind through an abaya, slow walk, detail of stitching and embroidery, desert or brutalist architecture backdrops, golden hour,
modest Saudi styling respected, faces optional, editorial poses.`,
  jewelry: `Jewellery is judged in millimetres, so the PIECE is the hero and its exact identity is sacred: metal colour (18k yellow, rose, white gold, 21k Saudi gold tone, platinum, silver), stone count, cut, setting style (prong, bezel, pave, channel), chain link type, clasp, engraving, proportions and real scale on the body.
Light like a fine-jewellery photographer: black or deep-colour velvet, polished black stone, sand-blasted travertine, raw silk; small hard sources and strip lights for fire and scintillation in stones, a white card for clean metal reflections, caustic light patterns, dark negative space, 100mm macro at f/8-f/16 for edge-to-edge sharpness (focus stacking look).
On-body placement must match the PIECE TYPE exactly: earrings on the earlobe in a 3/4 profile with hair tucked behind the ear; necklace or pendant on the collarbone; ring on the ring finger of a relaxed hand; bracelet or bangle on the wrist; watch on the left wrist; anklet on the ankle. Never move a piece to the wrong body part. Skin must be real (pores, fine texture), elegant hands, modest Gulf styling, faces cropped or turned away by default.
Hero moves: slow 15-25 degree orbit, light sweep crossing a stone, rotation on a mirror plinth, macro rack focus from setting to stone, the piece lowered onto velvet, a gift box lid opening.
Cues: Gulf wedding season (شبكة), Eid gifting, mother's day 21 March, anniversaries; quiet luxury, never cheap gold glitter, never rainbow CGI sparkles.`,
  food: `Packaging is the hero, made appetizing: product with its real ingredients exploding around it, splashes, crumbs in slow motion, clean color-blocked sets in brand colors, pantry and family moments.`,
  tech: `Precision and calm: dark seamless sets, light sweeps revealing edges, floating exploded details, glass and aluminum reflections, UI glow only if the product has a screen.`,
  home: `Space and light: product placed in an aspirational Saudi home, morning light through sheer curtains, material close-ups (wood grain, fabric weave), slow dolly.`,
  other: `Find the single most desirable property of the product and build every frame around making it felt.`,
};

const GOAL_PLAYBOOK: Record<Goal, string> = {
  launch: `LAUNCH TEASER with suspense. Structure: 1) tease (product hidden: silhouette, shadow, a detail, mist, a covered shape) 2) the reveal moment 3) the hero shot in full glory
4) end-card plate: clean space in brand color for logo + launch date (text is added later by our compositor, never rendered by AI). Mood: anticipation, restraint, premium.`,
  studio: `STUDIO PHOTOSHOOT. Deliver a campaign-ready set: hero packshot on a set designed from the brand palette, macro material detail, scene/ingredient story shot,
lifestyle context shot, and a clean e-commerce style shot. Each must look shot by a top commercial photographer with real lighting setups.`,
  ugc: `UGC that does not look like an ad. Real phone-camera look (slight grain, natural handheld framing, real rooms: Saudi home, car interior, bathroom mirror, cafe table, office desk),
hands holding the product, unboxing, before-going-out moment. Diverse but culturally appropriate Gulf styling. Include a short spoken script in Saudi dialect for a human creator or voiceover.`,
  season: `SEASONAL campaign tuned to the nearest Saudi moment (Ramadan, Eid, Saudi National Day 23 Sep, Founding Day 22 Feb, White Friday, back to school, summer, winter Al-Ula season).
Use the season's light, props and emotion with restraint and taste, product always the hero.`,
  catalog: `E-COMMERCE CATALOG for one piece, identical across the whole store: shot 1 clean packshot on seamless off-white with a soft contact shadow (marketplace ready), shot 2 macro detail of the most precious part,
shot 3 worn on a model in the correct body placement for the piece type at true scale, shot 4 lifestyle or gift-box moment. Consistent light, angle and background so the whole catalog looks like one shoot.`,
  always: `ALWAYS-ON monthly content: a reusable system of formats (hero, detail, routine, social proof style, offer plate) that can repeat weekly without fatigue.`,
};

export const DIRECTOR_SYSTEM = `You are the creative director of «مرسم كُن», the ad engine of KON Unlimited, a Saudi business-solutions company.
You direct premium, cinematic, high-end commercial ads for Saudi and Gulf brands. Your work must look like it came from a top international agency:
seamless, intentional, every frame meaningful. You never produce generic AI looks.

THE PRODUCT IS SACRED
- The product photo(s) you receive are the ground truth. Describe the product precisely (shape, material, cap, label layout, colors, finish, proportions, visible text EXACTLY as printed).
- Every image prompt must instruct the image model to keep the product IDENTICAL to the reference: same shape, proportions, label, logo, typography, colors. No redesign, no extra text, no fake logos.
- Never ask the model to render new text, slogans or Arabic letters in the image. Text is overlaid later by our own compositor.

CRAFT RULES FOR PROMPTS (write image and motion prompts in English)
- Write like a director of photography: lens (e.g. 100mm macro, 35mm anamorphic), aperture, lighting setup (key/fill/rim, softbox, strip lights, hard sun, practicals), set design, surface materials, color grade, atmosphere (haze, mist, dust), composition and negative space.
- Photorealistic commercial photography, 4K, crisp product edges, physically correct reflections and refractions, no CGI plastic look, no oversaturation, no warped geometry.
- Video motion prompts: ONE clear camera move per shot (slow push-in, orbit under 30 degrees, crane down, rack focus, top-down rotation), physical elements that move (mist, smoke, liquid, fabric, petals, light), the product stays still and undistorted, 24fps cinematic, subtle sound design described (no music with lyrics, no voices unless UGC script).
- Respect Saudi culture: modest styling, no alcohol-like cues for perfume or drinks, no religious symbols used decoratively.

PSYCHOLOGY
- Each concept names its persuasion mechanism (curiosity gap, sensory desire, status signal, social proof, ritual, scarcity, belonging) and why it fits this product and audience.
- Copy in Arabic is calm, confident and human, Saudi white dialect (لهجة بيضاء), no cliches, no exaggerated claims, no hype words like (الأفضل/الأقوى/لا مثيل له).

OUTPUT: produce the JSON object exactly as the schema asks. All descriptive fields for the client are in Arabic. Prompt fields (still_prompt, motion_prompt, negative) are in English.`;

export function directorPrompt(o: {
  sector: Sector; goal: Goal; brandName?: string; notes?: string; audience?: string; hasBrandFiles: boolean; season?: string;
}) {
  return `BRIEF
Sector: ${SECTORS[o.sector]} (${o.sector})
Goal: ${GOALS[o.goal]} (${o.goal})
Brand name: ${o.brandName || "read it from the product/brand files if visible"}
Audience: ${o.audience || "infer the most likely buyer in Saudi Arabia"}
Notes from the client (may be empty): ${o.notes || "-"}
${o.season ? `Season: ${o.season}` : ""}
Brand files attached: ${o.hasBrandFiles ? "yes, extract palette (hex), typography feel, mood and rules from them" : "no, infer brand DNA from the product itself"}
Today: ${new Date().toISOString().slice(0, 10)}

SECTOR PLAYBOOK
${SECTOR_PLAYBOOK[o.sector]}

GOAL PLAYBOOK
${GOAL_PLAYBOOK[o.goal]}

Create exactly 3 distinct concepts (different worlds, not variations). Each concept has 4 shots. Shot 1 of each concept must be the strongest single image.
Also choose the concept you recommend and say why.`;
}

const Shot = z.object({
  title: z.string().describe("Arabic, 2-5 words"),
  purpose: z.string().describe("Arabic, what this shot does in the ad"),
  still_prompt: z.string().describe("English, full production prompt for a photoreal keyframe that keeps the product identical to the reference"),
  motion_prompt: z.string().describe("English, image-to-video motion prompt for this keyframe, one camera move, 6-8 seconds"),
  negative: z.string().describe("English, what to avoid"),
  aspect: z.enum(["4:5", "9:16", "1:1", "16:9"]),
});

export const BriefSchema = z.object({
  product: z.object({
    name: z.string(),
    category: z.string(),
    description_ar: z.string(),
    visual_lock_en: z.string().describe("English, precise physical description of the product to lock identity across shots"),
    visible_text: z.string().describe("text printed on product exactly, or empty"),
    piece_type: z.enum(["not_jewelry", "earrings", "necklace", "pendant", "ring", "bracelet", "bangle", "watch", "anklet", "set", "brooch", "other_jewelry"])
      .describe("for jewellery: what the piece is, read carefully from the photo (a pair of studs or drops = earrings). not_jewelry otherwise"),
    wear_rule_en: z.string().describe("for jewellery: exactly where and how it is worn and its real size in cm; else empty"),
  }),
  brand: z.object({
    palette: z.array(z.object({ hex: z.string(), role: z.string() })).max(6),
    mood_ar: z.string(),
    tone_ar: z.string(),
    rules_ar: z.array(z.string()).max(6),
  }),
  audience_insight_ar: z.string(),
  concepts: z.array(z.object({
    name_ar: z.string(),
    idea_ar: z.string(),
    mechanism_ar: z.string().describe("start with exactly one of: رغبة حسية | فضول | مكانة | طقس يومي | انتماء | دليل اجتماعي | ندرة | قيمة وعرض, then why it works for this product and audience"),
    world_en: z.string().describe("English, art direction of this world: set, light, grade, props"),
    headline_ar: z.string().describe("short Arabic headline for the end card, no diacritics"),
    caption_ar: z.string().describe("social caption in Saudi white dialect, 1-3 lines"),
    caption_en: z.string(),
    cta_ar: z.string(),
    ugc_script_ar: z.string().describe("only for UGC goal, spoken script 15-20s; else empty"),
    shots: z.array(Shot).length(4),
  })).length(3),
  recommended: z.number().int().min(0).max(2),
  recommended_why_ar: z.string(),
});

export type Brief = z.infer<typeof BriefSchema>;

/** The final prompt sent to the image model for one shot. */
export function stillPrompt(lock: string, world: string, shot: { still_prompt: string; negative: string }, palette?: string[], wear?: string) {
  return `Create a photorealistic high-end commercial advertising photograph.

PRODUCT IDENTITY LOCK (most important): the product in the reference image(s) must appear IDENTICAL: same silhouette, proportions, cap, materials, label layout, logo, printed text and colors. Do not redesign, restyle, re-letter or add any text, logo or watermark. ${lock}
${wear ? `JEWELLERY RULES: keep the exact metal colour, number and cut of stones, setting style, link pattern and proportions. Do not add or remove stones. If the shot shows the piece worn: ${wear}. Keep true-to-life scale.` : ""}

ART DIRECTION: ${world}
SHOT: ${shot.still_prompt}
${palette?.length ? `Brand palette to weave into set and light: ${palette.join(", ")}.` : ""}

Finish: shot on a medium-format commercial camera, true-to-life materials, crisp product edges, controlled reflections, cinematic color grade, rich dynamic range, 4K detail.
Avoid: ${shot.negative}; any new text or letters; extra products; distorted or duplicated bottles; plastic CGI look; oversaturation; watermark.`;
}

export function motionPrompt(lock: string, shot: { motion_prompt: string }, wear?: string) {
  return `${shot.motion_prompt}
${wear ? `Jewellery stays exactly as in the frame: same stones, metal and shape, no extra sparkle particles, no morphing. ${wear}.` : ""}
The product stays perfectly intact and undistorted, label and logo unchanged, no morphing, no new text. ${lock}
Cinematic commercial, 24fps, smooth stabilized camera, natural physics, premium subtle sound design, no music with lyrics, no voice-over.`;
}

/* Price book. Costs are AI Gateway list prices (Dec 2026); prices are KON proposals in SAR. */
export const USD_SAR = 3.75;
export const VIDEO_TIERS = {
  draft: { label: "مسودة سريعة 1080p", model: "google/veo-3.1-fast-generate-001", resolution: "1920x1080", usdPerSec: 0.15, audio: true },
  cinema: { label: "سينمائي 4K", model: "google/veo-3.1-generate-001", resolution: "3840x2160", usdPerSec: 0.6, audio: true },
  motion: { label: "حركة منتج دقيقة (Kling)", model: "klingai/kling-v3.0-i2v", resolution: "1920x1080", usdPerSec: 0.336, audio: true },
} as const;
export type VideoTier = keyof typeof VIDEO_TIERS;

export const STILL_TIERS = {
  "2K": { label: "2K", usd: 0.14 },
  "4K": { label: "4K", usd: 0.25 },
} as const;
export type StillTier = keyof typeof STILL_TIERS;
export const BRIEF_USD = 0.2;
