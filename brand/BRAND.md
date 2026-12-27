# Zarah Beauty: brand sheet from the flyer

Source: [flyer-strong-whitening-repair-soap.png](reference/flyer-strong-whitening-repair-soap.png), a 493 x 1080 phone screenshot supplied 2026-12-27. Both sides of the flyer are cut off. Text in [brackets] is our guess at a cut-off part. The name, logo, colours and fonts were applied to the website on 2026-12-27.

## 1. Company

| | |
| --- | --- |
| Name on the logo | **Zarah Beauty** (with an "h", confirmed by the user) |
| Full name in the footer | **[Z]arahbeauty Skincare & Spa Clinic** |
| What they do | Skincare products for face and body, plus a skincare and spa clinic. The flyer lists no treatments. |
| Main promise | Clearer, smoother, brighter, more even-looking skin |
| Footer line | "[Q]uality skincare. Carefully prepared. Beauty with confidence." |
| Closing line | "Beauty with confidence. Glow without limits." |
| Product line | "Cleanse • Repair • Renew • Reveal your glow" |
| Not on the visible part | Prices, sizes, phone, address, social accounts, NAFDAC numbers |

## 2. Logo

A thin-to-thick ring opens into a large leaf, with a small leaf bud hanging inside it. The ring holds a swash "Z" with a curled top and a looped tail; "arah" follows in a high-contrast serif, with "BEAUTY" in small spaced serif capitals under it. One colour only: pink on light, white on pink.

| File | Use |
| --- | --- |
| `logo/zarah-beauty-logo-pink.svg` | Header, light backgrounds |
| `logo/zarah-beauty-logo-white.svg` | Pink backgrounds, product labels |
| `logo/zarah-beauty-mark-pink.svg`, `-white.svg` | Icon only: favicon, small spaces |

These are **redrawn** from the jar label, where the logo is only about 95 pixels wide. They follow its shapes closely, but the letters are Playfair Display, not necessarily the original font. Replace them with the original file if the owner has it. The flyer's corner version adds "[SKI]NCARE & [SPA] CLINIC" in serif capitals below.

## 3. Colours

Sampled from flat areas; expect small differences from the original because the image is compressed.

| Role | Hex | Where |
| --- | --- | --- |
| **Brand pink** | `#DA0452` | Bands, headings, icons, footer |
| Label pink | `#E70447` | Jar label, slightly redder |
| Blush page | `#FCF3F1` | Background |
| Blush panel | `#FBEAEB` | Cards and sections |
| Soft pink | `#F2B3CC` (by eye) | Strip under "Highly recommended", thin outlines |
| Ink | `#0E0B0E` | First headline line, body text |
| Gold | `#C39726`, highlight `#E8AD43` | Soap lid, stars, seals |
| Jar black | `#100607` | Jars, serum bottle |
| Leaf green | `#4E7721` | Ingredient photos only |
| Sunscreen orange | `#F27609` | Sunscreen tube only |

White on brand pink has a contrast of 5.1:1, and brand pink on blush about 4.6:1, so both pass for normal text (4.5:1). Gold and orange fail on white (2.7 and 2.9): decoration only.

## 4. Fonts

Matched by eye from a small image, so these are close free equivalents, not confirmed names.

| Use | Looks like | Suggested (Google Fonts) |
| --- | --- | --- |
| Logo lettering | High-contrast serif | Playfair Display (logo only) |
| Headlines | Bold condensed capitals | Barlow Condensed Bold or Bebas Neue |
| Product name on labels | Squared techno-style capitals mixing in lowercase forms ("w", "n") | No match found; needs the original |
| Body text, small headings | Plain rounded-corner sans | Rubik |

Style details: rounded pink bars with white capitals, thin pink outlines, circular line icons, round tick marks, a white curved swoosh across the top right of every pink label.

## 5. Products

| Product | What the flyer says it does | Container |
| --- | --- | --- |
| **Strong Whitening Repair Soap X2** | "A carefully prepared skincare soap made with natural raw materials, essential oils and botanical powders to help support clearer, smoother, brighter and healthier looking skin." Face and body. | Wide black jar, pink label, ribbed gold screw lid |
| **[Brig]htening Body Oil** | Deeply nourishes and locks in moisture for a soft, radiant and glowing skin | Almost fully cut off: pink label, pale cap |
| **Exfoliating Scrub** | Removes dead skin cells, unclogs pores and improves texture for a smoother, brighter skin | Black jar, pink label, smooth black lid |
| **Brightening Body Cream** | Hydrates, repairs, evens skin tone and keeps your skin soft and radiant all day | Same jar, pearl or pale rose lid |
| **Glow Boost Serum** | Targets dark spots, reduces hyperpigmentation and promotes a brighter, flawless complexion | Dark dropper bottle, black rubber bulb, pink label |
| **Sunscreen** [more may follow] | Protects yo[ur skin] from harmful [UVA] & UVB rays, prevents da[rk] spots, sunb[urn] and premat[ure] aging | Orange tube with sun drawing, white cap, stands on its cap |

### Repair soap in detail

- **Ingredients:** [Ne]em ([an]tibacterial, [anti-inflam]matory; helps soothe and support skin), royal jelly (nourishes and revitalizes the skin for a soft, healthy glow), aloe vera (soothes, hydrates and helps calm irritated skin).
- **Benefits:** fades dark spots and discoloration; reduces acne and pimples; evens skin tone and brightens; improves skin texture; softens ro[ugh] and bumpy s[kin]; reveals he[althy], glowing sk[in].
- **Perfect for:** [dark] spots and [uneve]n tone; pimples and acne-prone skin; post-acne marks; dark elbows and knees; dark armpits and neck; dark areas on the buttocks; rashes or bumps; all skin types (face and bo[dy]).
- **Badges:** 100% natural, super effective; safe for face and body; suitable for all skin types; gentle yet powerful; visible results with consistent use; highly recommended by our happy customers.

**How to use, as printed**

1. Prepare: wet your body or face with water. For the body, rinse with warm water first, then apply the soap. "This helps open the pores and allows the soap to work more effectively."
2. Face: work in gently in a circular motion for "3 seconds – 1 minute", then rinse thoroughly.
3. Body: apply all over, massage in circular motions, leave on for 5 to 10 minutes before taking your bath.
4. After: rinse thoroughly with clean w[ater], pat dry gently, use daily for best and faster results.

## 6. Rebuilding the products in Sculta

Sculta makes the shapes; colour, gloss and labels are added in Three.js, in `apps/storefront/src/modules/products/components/product-3d`. All six are built. Ratios are rough, measured from the flyer.

| Model | Height to width | Shape notes | Finish |
| --- | --- | --- | --- |
| Soap jar | 1.15 | Straight wide cylinder, rounded base and shoulder, short neck, lid slightly narrower than the body with 3 soft ribs | Gloss black, brushed gold lid |
| Scrub jar | 1.2 | Same family, smooth lid almost as wide as the body | Gloss black, black lid |
| Cream jar | 1.05 | Can share the scrub jar's shape | Gloss black, pearl lid |
| Serum bottle | 3.15 | Cylinder, round shoulder, ribbed collar, tapered rubber bulb | Dark amber or black glass |
| Sunscreen tube | 2.2 | Flat crimped top, tapering to a round cap at the bottom | Orange on the flyer; hot pink and white with a white cap on the site (user's choice) |
| Body oil | 2.7 (our design) | Needs a photo to check | Amber, pearl cap |

One jar shape with swappable lids covers three products. Label: brand pink wrap, white swoosh at top right, white logo centred, product name below in two lines. Enlarged crops are in `reference/`.

## 7. Check before publishing

- **"Clinic & Spa" or "Skincare & Spa Clinic"?** The website uses the first, the flyer the second.
- **The flyer's pictures can't be fully trusted.** The Exfoliating Scrub jar is labelled "Brightening Body Cream", and the serum's label does not appear to say "Glow Boost". Get photos of the real containers.
- **"X2":** double strength or a pack of two?
- **"3 seconds – 1 minute"** may be a typing mistake (30 seconds?).
- **Don't publish these without proof:** the "Aisha M." five-star quote, the before-and-after photos (source and consent unknown), "100% natural", "safe", "suitable for all skin types", and the acne, rash, antibacterial and pigmentation claims.
- **Whitening products:** confirm the full ingredient list and NAFDAC registration of each product, and have the wording checked against NAFDAC's current rules.
- The "InSh[ot]" mark at the bottom right is a video app's watermark, not part of the brand.
