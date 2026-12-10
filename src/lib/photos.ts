/**
 * All photographs used on the site live here.
 *
 * These are placeholder images from Unsplash (free licence), chosen for a punchy
 * red / deep black / sky blue / cream palette. To use Shridhar C's own work, replace
 * `src` with a path such as "/photos/portrait-01.webp" (put files in /public/photos)
 * and update `alt`. Keep images portrait (3:4) and around 720–1024px on the long side.
 *
 * `color` is the dominant colour, shown as a placeholder while the texture streams in.
 */
export type Category =
  | "Portraits"
  | "Weddings"
  | "Fashion"
  | "Editorial"
  | "Street"
  | "Travel"
  | "Landscapes";

export interface Photo {
  src: string;
  alt: string;
  category: Category;
  color: string;
}

const u = (id: string, w = 720) =>
  `https://images.unsplash.com/photo-${id}?fm=webp&fit=crop&w=${w}&h=${Math.round((w * 4) / 3)}&q=72`;

export const photos: Photo[] = [
  { src: u("1612692931984-b982b8fa93f6"), alt: "Man in a black crew-neck shirt against a deep red backdrop", category: "Portraits", color: "#9e1b16" },
  { src: u("1792964519555-a4bffaebb966"), alt: "Woman in a grey dress and hat on a concrete ledge against a blue sky", category: "Fashion", color: "#5c94cf" },
  { src: u("1610173827043-9db50e0d8ef9"), alt: "Bride in a red bridal outfit with gold jewellery and henna", category: "Weddings", color: "#8d1d1b" },
  { src: u("1620122303020-87ec826cf70d"), alt: "Black and white portrait of a woman in a black shirt", category: "Portraits", color: "#2a2a2a" },
  { src: u("1614598943942-dcf1cba9983f"), alt: "Red and white neon signage glowing at night", category: "Street", color: "#b3201e" },
  { src: u("1547483238-fab280308b0d"), alt: "Snow-capped mountain range under a clear sky", category: "Landscapes", color: "#6d93bf" },
  { src: u("1669675430030-911bd4748c25"), alt: "Portrait of a woman with red hair", category: "Portraits", color: "#7a2a1f" },
  { src: u("1717764463751-e2edadc7bace"), alt: "Woman in a black suit and sunglasses posing", category: "Fashion", color: "#1b1b1b" },
  { src: u("1630526720753-aa4e71acf67d"), alt: "Couple in traditional Indian wedding attire on a rock by a river", category: "Weddings", color: "#6b6a5c" },
  { src: u("1498857006179-0ab79e24640b"), alt: "Person holding a black umbrella on a city street", category: "Street", color: "#2b2b2b" },
  { src: u("1790108924076-7510f00bf65a"), alt: "Woman in a yellow puff-sleeve dress against a bright blue sky", category: "Fashion", color: "#3f86d8" },
  { src: u("1708010842657-76604986a083"), alt: "Man standing in front of a red wall", category: "Editorial", color: "#a0231d" },
  { src: u("1562814830-8286a3397045"), alt: "Deep blue ocean seen from above", category: "Travel", color: "#1e5a8c" },
  { src: u("1757649906448-4af881343319"), alt: "Black and white portrait of a young woman", category: "Portraits", color: "#3a3a3a" },
  { src: u("1647283314521-f4c4a5cf8c40"), alt: "Woman in a red dress and hat sitting in a field", category: "Fashion", color: "#a33326" },
  { src: u("1599462616558-2b75fd26a283"), alt: "Groom in a white sherwani kissing his bride in a red and cream lehenga", category: "Weddings", color: "#8a3a33" },
  { src: u("1591209269667-a7773dfebc44"), alt: "Red and black shadow play on a floor", category: "Street", color: "#9c1d18" },
  { src: u("1585773622343-e676e2bab1f8"), alt: "Snow-covered mountain under a blue sky", category: "Landscapes", color: "#4f86c2" },
  { src: u("1717764407368-a81799898155"), alt: "Woman in a black dress posing for an editorial", category: "Editorial", color: "#222222" },
  { src: u("1622817438747-6489ae2a71fd"), alt: "Woman with her hands on her face, warm studio light", category: "Portraits", color: "#7c3b2c" },
  { src: u("1600685890506-593fdf55949b"), alt: "Bride in traditional red attire with an ornate veil", category: "Weddings", color: "#952420" },
  { src: u("1613544177363-eb77bb535e44"), alt: "Black electric wires crossing a blue sky", category: "Travel", color: "#3b7fd0" },
  { src: u("1495462911434-be47104d70fa"), alt: "Woman in a black hat, high-contrast portrait", category: "Editorial", color: "#262626" },
  { src: u("1563816950549-61805fb9be7a"), alt: "Red post box on a street corner", category: "Street", color: "#b5241f" },
  { src: u("1602582332477-2e82e54d6596"), alt: "Woman in a black leather jacket standing on a wooden dock", category: "Fashion", color: "#4c6f8f" },
  { src: u("1598534305926-f78661fa9258"), alt: "Grey rocky mountain under a blue sky", category: "Landscapes", color: "#6a88a8" },
  { src: u("1654206399388-3594031f9a07"), alt: "Person reaching up into a beam of red light", category: "Editorial", color: "#7d1410" },
  { src: u("1654156577076-e0350ba86cc1"), alt: "Close-up of a couple holding hands at their wedding", category: "Weddings", color: "#a8765b" },
  { src: u("1778405953873-413e3d5d8915"), alt: "Black and white portrait of an older man", category: "Portraits", color: "#3d3d3d" },
  { src: u("1781963092854-fe48510ca47e"), alt: "Sandy beach and green dunes under a clear blue sky", category: "Travel", color: "#7fa9d4" },
  { src: u("1554117613-6f51683992d9"), alt: "Woman holding her sunglasses, sitting by a road", category: "Fashion", color: "#9a7f6a" },
];

/** Small version of a photo URL for thumbnails in the HTML layer. */
export const thumb = (src: string, w = 240) =>
  src.replace(/w=\d+&h=\d+/, `w=${w}&h=${Math.round((w * 4) / 3)}`);
