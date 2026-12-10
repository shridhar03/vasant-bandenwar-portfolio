/**
 * All photographs used on the site live here, in /public/photos (480×640 WebP, 3:4).
 *
 * To swap a photo, replace its file in /public/photos (or add a new one) and update the
 * entry below. Keep images portrait (3:4); 720–1024px on the long side looks sharpest.
 *
 * `color` is the dominant colour, shown as a placeholder while the texture streams in.
 */
import { asset } from "./asset";

export type Category = string;

export interface Photo {
  src: string;
  alt: string;
  category: Category;
  color: string;
}

const p = (file: string) => asset(`/photos/${file}`);

export const photos: Photo[] = [
  { src: p("01-pre-wedding.webp"), alt: "Couple embracing on a seaside cliff at sunset", category: "Pre-wedding", color: "#b7a79c" },
  { src: p("02-wedding.webp"), alt: "Bride and groom celebrating under string lights with guests", category: "Weddings", color: "#706151" },
  { src: p("03-portrait.webp"), alt: "Portrait of an older man by a window", category: "Portraits", color: "#685448" },
  { src: p("04-landscape.webp"), alt: "Snow peaks reflected in a still mountain lake", category: "Landscapes", color: "#88939b" },
  { src: p("05-travel-balloons.webp"), alt: "Traveller watching hot-air balloons over a rocky valley", category: "Travel", color: "#b2a59a" },
  { src: p("06-street.webp"), alt: "Rainy neon street at night with umbrellas", category: "Street", color: "#625a5b" },
  { src: p("07-wildlife.webp"), alt: "Lioness and cub in golden grassland", category: "Wildlife", color: "#af8f6b" },
  { src: p("08-architecture.webp"), alt: "Curving modern building around a courtyard", category: "Architecture", color: "#838f98" },
  { src: p("09-macro.webp"), alt: "Dragonfly with dewdrops on a green stem", category: "Macro", color: "#617640" },
  { src: p("10-astro.webp"), alt: "Milky Way over a desert rock arch", category: "Astrophotography", color: "#5a4d51" },
  { src: p("11-sports.webp"), alt: "Sprinter crossing the finish line in a stadium", category: "Sports", color: "#856a63" },
  { src: p("12-documentary.webp"), alt: "Villagers gathered in a courtyard", category: "Documentary", color: "#827562" },
  { src: p("13-fashion.webp"), alt: "Woman in a flowing green dress on desert dunes", category: "Fashion", color: "#969386" },
  { src: p("14-fine-art.webp"), alt: "Long-exposure pier in a calm grey sea", category: "Fine Art", color: "#c2c5c6" },
  { src: p("15-food.webp"), alt: "Rustic bread, cheese and figs on a board", category: "Food", color: "#896b50" },
  { src: p("16-underwater.webp"), alt: "Diver and sea turtle over a coral reef", category: "Underwater", color: "#5a959e" },
  { src: p("17-drone.webp"), alt: "Aerial view of a winding road along a turquoise coast", category: "Aerial", color: "#6b7458" },
  { src: p("18-black-white.webp"), alt: "Black and white street musicians", category: "Black & White", color: "#4c4c4b" },
  { src: p("19-cityscape.webp"), alt: "City skyline and river at dusk", category: "Cityscape", color: "#807679" },
  { src: p("20-concert.webp"), alt: "Guitarist performing to a cheering crowd", category: "Concert", color: "#6b6673" },
  { src: p("21-conceptual.webp"), alt: "Hands holding an open book of stars", category: "Conceptual", color: "#4a5054" },
  { src: p("22-interior.webp"), alt: "Bright living room with plants", category: "Interior", color: "#c0b7a8" },
  { src: p("23-automotive.webp"), alt: "Red classic sports car on a mountain road", category: "Automotive", color: "#857569" },
  { src: p("24-pet.webp"), alt: "Golden retriever catching a frisbee", category: "Pets", color: "#a18e5b" },
  { src: p("25-festival.webp"), alt: "Dancers covered in colour at a festival", category: "Cultural", color: "#aa725b" },
  { src: p("26-adventure.webp"), alt: "Climber on a cliff face above a valley", category: "Adventure", color: "#879198" },
  { src: p("27-abstract.webp"), alt: "Wind-shaped sand dunes", category: "Abstract", color: "#ba9578" },
  { src: p("28-family.webp"), alt: "Parents holding their newborn", category: "Family", color: "#a07a67" },
  { src: p("29-expedition.webp"), alt: "Wooden boat sailing through a fjord", category: "Travel", color: "#879194" },
  { src: p("30-product.webp"), alt: "Perfume bottle on a stone with leaves", category: "Product", color: "#b3a38e" },
  { src: p("31-industrial.webp"), alt: "Robotic arms welding in a factory", category: "Industrial", color: "#685849" },
  { src: p("32-night.webp"), alt: "Lantern-lit night market", category: "Night", color: "#695345" },
];

/** Thumbnail URL for the HTML layer (local files are already small). */
export const thumb = (src: string, _w = 240) => src;
