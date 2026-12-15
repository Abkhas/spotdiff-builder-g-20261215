// Swap classes, stall slots and the honest scale counts for the market.
// 30 stalls x 16 swapped details + a 20-swap finale = 500 swaps.
// Each stall shows 24 swappable objects: 16 swapped, 8 honest lookalikes,
// so 30 x 8 = 240 lookalikes. 24 swap classes rotate through the slots.
export const STALLS = 30;
export const SWAPS_PER_STALL = 16;
export const FINALE_SWAPS = 20;
export const TOTAL_SWAPS = STALLS * SWAPS_PER_STALL + FINALE_SWAPS; // 500
export const LOOKALIKES_PER_STALL = 8;
export const TOTAL_LOOKALIKES = STALLS * LOOKALIKES_PER_STALL; // 240

export const AISLES = ["Clock Row", "Jar Alley", "Hat Corner", "Book Nook", "Lamp Lane"];
export const STALL_NAMES = [
  "Mabel's Own Pitch", "The Brass Key Stall", "Sunday Best Hats", "Jar & Jam Co.",
  "The Clockmender", "Teapots Two Ways", "Pickle & Preserve Co.", "Boots & Laces",
  "The Plant Barrow", "Candle Corner", "Mirror & Comb", "Umbrella Stand",
  "The Ribbon Box", "Keys Cut While-U-Wait", "Lamp Oil & Wick", "Bookstall B",
  "The Cat's Favourite", "Price-Tag Pete's", "Bunting & Bows", "The Jam Jar Twins",
  "Hatpins & Feathers", "The Dial Tuner", "Boot Polish Row", "Fern & Fig",
  "The Candle Dipper", "Looking-Glass Lane", "Brolly & Cane", "The Tag Swapper's",
  "Second-Hand Sunday", "The Last Stall Standing",
];

// 24 slots per stall. `cls` is the swap class a variant change belongs to;
// 24 distinct classes. `subtle` 1 (obvious, Mabel claims first) .. 5 (quiet).
export const SLOTS = [
  { id: "sign",    cls: "SIGN LETTER",   subtle: 2, label: "stall sign" },
  { id: "clock",   cls: "CLOCK HAND",    subtle: 3, label: "wall clock" },
  { id: "price",   cls: "PRICE DIGIT",   subtle: 2, label: "price board" },
  { id: "bunting", cls: "FLAG COLOUR",   subtle: 1, label: "bunting flag" },
  { id: "awning",  cls: "AWNING STRIPE", subtle: 4, label: "awning stripe" },
  { id: "tag",     cls: "TAG NUMBER",    subtle: 3, label: "hanging tag" },
  { id: "jar",     cls: "JAR STRIPES",   subtle: 3, label: "jam jar" },
  { id: "lamp",    cls: "SHADE COLOUR",  subtle: 1, label: "table lamp" },
  { id: "hat",     cls: "HAT BAND",      subtle: 2, label: "bowler hat" },
  { id: "book",    cls: "SPINE LETTER",  subtle: 4, label: "book spine" },
  { id: "teapot",  cls: "SPOUT TURN",    subtle: 2, label: "teapot" },
  { id: "radio",   cls: "DIAL MARK",     subtle: 4, label: "radio dial" },
  { id: "boot",    cls: "LACE COLOUR",   subtle: 3, label: "boot laces" },
  { id: "plant",   cls: "LEAF COUNT",    subtle: 3, label: "potted fern" },
  { id: "cat",     cls: "TAIL CURL",     subtle: 2, label: "stall cat" },
  { id: "ribbon",  cls: "KNOT SIDE",     subtle: 4, label: "ribbon bow" },
  { id: "keys",    cls: "KEY COUNT",     subtle: 3, label: "key ring" },
  { id: "candle",  cls: "FLAME LEAN",    subtle: 5, label: "candle flame" },
  { id: "mirror",  cls: "MIRROR CRACK",  subtle: 5, label: "hand mirror" },
  { id: "brolly",  cls: "BROLLY BAND",   subtle: 2, label: "umbrella" },
  { id: "vase",    cls: "VASE FLOWER",   subtle: 2, label: "vase flower" },
  { id: "globe",   cls: "GLOBE TILT",    subtle: 4, label: "desk globe" },
  { id: "scale",   cls: "SCALE NEEDLE",  subtle: 5, label: "brass scales" },
  { id: "chest",   cls: "CHEST LATCH",   subtle: 3, label: "wooden chest" },
];
export const SWAP_CLASSES = [...new Set(SLOTS.map((s) => s.cls))]; // 24

export const STAKE_TABLE = [
  { mult: 1, pay: 160, refund: false },
  { mult: 2, pay: 330, refund: false },
  { mult: 3, pay: 520, refund: true },
];
export const TOOLS = [
  { id: "lens",   name: "LENS",   price: 40,  charges: 3, blurb: "ring one aisle" },
  { id: "aisle",  name: "AISLE",  price: 75,  charges: 2, blurb: "name the shelf" },
  { id: "shade",  name: "SHADE",  price: 150, charges: 1, blurb: "+20s of Sunday" },
  { id: "freeze", name: "FREEZE", price: 150, charges: 2, blurb: "Mabel frozen 30s" },
];
export const SUSPECTS = [
  { name: "MABEL", role: "rival tag-swapper", price: 900, tell: "ink on her thumb" },
  { name: "PETE", role: "price-tag Pete", price: 600, tell: "tags in his pocket" },
  { name: "THE CAT", role: "stall cat, repeat offender", price: 300, tell: "ribbon on its paw" },
];
