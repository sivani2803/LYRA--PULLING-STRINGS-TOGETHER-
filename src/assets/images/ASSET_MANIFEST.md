# LYRA 2.0 Visual Asset Manifest

This manifest tracks all 16 visual assets specified for the LYRA 2.0 transformation.

## Generation Status Summary

During asset generation, **6 original assets** were generated via the AI image generator and converted/optimized to `.webp` format inside `src/assets/images/`, plus `public/og-image.webp` (1200×630 Open Graph card) and `public/favicon.svg`.

The remaining **10 assets** encountered an upstream model capacity/quota exhaustion error (`RESOURCE_EXHAUSTED`, HTTP 429 — quota reset ~168 hours). Per engineering transparency requirements, these 10 slots were **not** filled with generic stock/Unsplash URLs or duplicate photos across unrelated sections. Instead, custom art-directed SVG editorial illustrations (`src/components/common/EditorialIllustrations.tsx`) occupy those slots cleanly with matching warm ivory (`#F8F5EE`), forest green (`#12372A`), emerald (`#168C72`), earth sand (`#DCCCB5`), and amber (`#F4B942`) tones.

---

## Generated & Optimized Assets (Present in `src/assets/images/`)

| Filename | Role / Section | Aspect Ratio | Status |
| --- | --- | --- | --- |
| `community-resilience.webp` | Section 3 — Community Resilience (Kerala courtyard) | 4:5 (cropped from 3:4) | **Generated & WebP Optimized** |
| `resource-logistics.webp` | Section 6 / Partner Operations Warehouse | 16:9 | **Generated & WebP Optimized** |
| `field-coordination.webp` | Section 6 / Field Operations Center | 16:9 | **Generated & WebP Optimized** |
| `partner-collaboration.webp` | Section 9 / Partner Team Staging Supplies | 16:9 | **Generated & WebP Optimized** |
| `lyra-ecosystem.webp` | Section 5 — Humanitarian Ecosystem Isometric | 16:9 | **Generated & WebP Optimized** |
| `category-water.webp` | Section 7 — Drinking Water Supplies | 4:3 | **Generated & WebP Optimized** |

---

## Quota-Limited Asset Prompts (Ready for Generation Once Quota Resets)

### 1. `hero-humanitarian-relief.webp` (21:9 or 16:9)
- **Target Path:** `src/assets/images/hero-humanitarian-relief.webp`
- **Prompt:** Cinematic, wide-angle documentary photograph in India showing humanitarian volunteers wearing forest-green vests collaboratively distributing sealed drinking water and dry ration packs to community families recovering after monsoon flooding, in a sunlit rural Indian courtyard with misty green hills and golden sunlight breaking through clearing clouds. Authentic Indian expressions, human dignity, hopeful atmosphere, darker shaded negative space on the left third for headline placement. No text, no logos, no watermarks.

### 2. `volunteer-delivery.webp` (4:5 / 3:4)
- **Target Path:** `src/assets/images/volunteer-delivery.webp`
- **Prompt:** Documentary photograph of a dedicated young Indian humanitarian volunteer carrying neatly packed relief boxes and smiling warmly as they hand essential supplies to a rural Indian family outside a sun-dappled community home surrounded by green foliage. Natural afternoon daylight, authentic human dignity, warm earth and sage color grading. No text, no logos, no watermarks.

### 3. `geographic-context.webp` (21:9 / 16:9)
- **Target Path:** `src/assets/images/geographic-context.webp`
- **Prompt:** Cinematic wide aerial drone photograph of an Indian riverside valley community surrounded by winding rural roads, green agricultural fields, bridges across a meandering river, and clustered hillside settlements after monsoon rains, illustrating the geographical terrain of humanitarian logistics in India. Warm golden-hour atmospheric light, deep emerald and sand palette, crisp natural detail. No text, no labels, no watermarks.

### 4. `category-food.webp` (4:3)
- **Target Path:** `src/assets/images/category-food.webp`
- **Prompt:** Carefully art-directed overhead editorial photograph of humanitarian emergency food supplies neatly arranged on a warm rustic wooden table: burlap and kraft-paper ration packages, bowls of basmati rice, golden lentils, grain sacks, and sealed dry ration bags. Warm natural daylight, earthy sand and forest green tones. No brand logos, no text, no watermarks.

### 5. `category-medical.webp` (4:3)
- **Target Path:** `src/assets/images/category-medical.webp`
- **Prompt:** Editorial documentary photograph of neatly organized emergency medical relief kits, sterile bandages, oral rehydration packets, and trauma response pouches inside clean medical staging cases in warm clinical daylight. Forest green, ivory, and subtle critical-red medical accents. No brand logos or watermarks.

### 6. `category-shelter.webp` (4:3)
- **Target Path:** `src/assets/images/category-shelter.webp`
- **Prompt:** Documentary photograph of clean, well-organized temporary humanitarian relief shelters and waterproof tarpaulin tents pitched on dry ground with rolled sleeping mats and solar lanterns in warm morning light in rural India. Dignified, orderly, calm atmosphere. No text or logos.

### 7. `category-clothing.webp` (4:3)
- **Target Path:** `src/assets/images/category-clothing.webp`
- **Prompt:** Tactile editorial photograph of neatly folded thermal wool-blend relief blankets, waterproof rain ponchos, and clean seasonal clothing bundles stacked in kraft care cartons inside a warm sunlit Indian staging hub. No text or logos.

### 8. `category-hygiene.webp` (4:3)
- **Target Path:** `src/assets/images/category-hygiene.webp`
- **Prompt:** Thoughtfully composed editorial photograph of family sanitation and hygiene kits—soap bars, sealed clean towels, disinfectant bottles, and water purification strips—arranged neatly in recyclable relief packs under soft daylight. No brand labels or text.

### 9. `auth-humanity.webp` (4:5 / 3:4)
- **Target Path:** `src/assets/images/auth-humanity.webp`
- **Prompt:** Atmospheric, dignified portrait-oriented documentary photograph of Indian humanitarian coordinators and volunteers loading a relief vehicle at dusk beside warm camp lanterns, conveying quiet purpose, trust, and collective responsibility. Deep forest and midnight shadows with warm amber highlights. No text or watermarks.

### 10. `humanity-together.webp` (16:9)
- **Target Path:** `src/assets/images/humanity-together.webp`
- **Prompt:** Emotionally resonant wide cinematic photograph of Indian volunteers and community neighbors walking together along a rural causeway at golden sunset carrying relief parcels and smiling with quiet solidarity. Warm amber sky, deep forest hills, hopeful recovery atmosphere. No text, no logos, no watermarks.
