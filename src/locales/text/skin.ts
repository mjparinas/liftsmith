import type { Message } from "@/lib/i18n";

// Text for keys starting "skin.": the 3D lifter skins (src/lib/skins.ts), in every language.
// English is the source.

export const en = {
  "skin.holo": "Classic cyan",
  "skin.hybrid": "Hybrid flesh",
  "skin.holo-magenta": "Magenta hologram",
  "skin.holo-lime": "Lime hologram",
  "skin.holo-gold": "Gold hologram",
  "skin.holo-violet": "Violet hologram",
  "skin.holo-sunset": "Sunset hologram",
  "skin.hybrid-candy": "Candy hybrid",
  "skin.hybrid-mint": "Mint hybrid",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plasma",
  "skin.hybrid-glass": "Glass hybrid",
  "skin.hybrid-watercolor": "Watercolour",
} as const;

type Key = keyof typeof en;

export const es: Partial<Record<Key, Message>> = {
  "skin.holo": "Cian clásico",
  "skin.hybrid": "Piel híbrida",
  "skin.holo-magenta": "Holograma magenta",
  "skin.holo-lime": "Holograma lima",
  "skin.holo-gold": "Holograma dorado",
  "skin.holo-violet": "Holograma violeta",
  "skin.holo-sunset": "Holograma atardecer",
  "skin.hybrid-candy": "Híbrido caramelo",
  "skin.hybrid-mint": "Híbrido menta",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plasma",
  "skin.hybrid-glass": "Híbrido cristal",
  "skin.hybrid-watercolor": "Acuarela",
};

export const fr: Partial<Record<Key, Message>> = {
  "skin.holo": "Cyan classique",
  "skin.hybrid": "Peau hybride",
  "skin.holo-magenta": "Hologramme magenta",
  "skin.holo-lime": "Hologramme citron vert",
  "skin.holo-gold": "Hologramme or",
  "skin.holo-violet": "Hologramme violet",
  "skin.holo-sunset": "Hologramme coucher de soleil",
  "skin.hybrid-candy": "Hybride bonbon",
  "skin.hybrid-mint": "Hybride menthe",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plasma",
  "skin.hybrid-glass": "Hybride verre",
  "skin.hybrid-watercolor": "Aquarelle",
};

export const de: Partial<Record<Key, Message>> = {
  "skin.holo": "Klassisches Cyan",
  "skin.hybrid": "Hybrid-Haut",
  "skin.holo-magenta": "Magenta-Hologramm",
  "skin.holo-lime": "Limetten-Hologramm",
  "skin.holo-gold": "Gold-Hologramm",
  "skin.holo-violet": "Violett-Hologramm",
  "skin.holo-sunset": "Sonnenuntergang-Hologramm",
  "skin.hybrid-candy": "Bonbon-Hybrid",
  "skin.hybrid-mint": "Minz-Hybrid",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plasma",
  "skin.hybrid-glass": "Glas-Hybrid",
  "skin.hybrid-watercolor": "Aquarell",
};

export const it: Partial<Record<Key, Message>> = {
  "skin.holo": "Ciano classico",
  "skin.hybrid": "Pelle ibrida",
  "skin.holo-magenta": "Ologramma magenta",
  "skin.holo-lime": "Ologramma lime",
  "skin.holo-gold": "Ologramma oro",
  "skin.holo-violet": "Ologramma viola",
  "skin.holo-sunset": "Ologramma tramonto",
  "skin.hybrid-candy": "Ibrido caramella",
  "skin.hybrid-mint": "Ibrido menta",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plasma",
  "skin.hybrid-glass": "Ibrido vetro",
  "skin.hybrid-watercolor": "Acquerello",
};

export const ja: Partial<Record<Key, Message>> = {
  "skin.holo": "クラシックシアン",
  "skin.hybrid": "ハイブリッドスキン",
  "skin.holo-magenta": "マゼンタホログラム",
  "skin.holo-lime": "ライムホログラム",
  "skin.holo-gold": "ゴールドホログラム",
  "skin.holo-violet": "バイオレットホログラム",
  "skin.holo-sunset": "サンセットホログラム",
  "skin.hybrid-candy": "キャンディハイブリッド",
  "skin.hybrid-mint": "ミントハイブリッド",
  "skin.holo-matrix": "マトリックス",
  "skin.holo-plasma": "プラズマ",
  "skin.hybrid-glass": "グラスハイブリッド",
  "skin.hybrid-watercolor": "水彩",
};

export const pt: Partial<Record<Key, Message>> = {
  "skin.holo": "Ciano clássico",
  "skin.hybrid": "Pele híbrida",
  "skin.holo-magenta": "Holograma magenta",
  "skin.holo-lime": "Holograma limão",
  "skin.holo-gold": "Holograma dourado",
  "skin.holo-violet": "Holograma violeta",
  "skin.holo-sunset": "Holograma pôr do sol",
  "skin.hybrid-candy": "Híbrido doce",
  "skin.hybrid-mint": "Híbrido menta",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plasma",
  "skin.hybrid-glass": "Híbrido vidro",
  "skin.hybrid-watercolor": "Aquarela",
};

export const ko: Partial<Record<Key, Message>> = {
  "skin.holo": "클래식 시안",
  "skin.hybrid": "하이브리드 스킨",
  "skin.holo-magenta": "마젠타 홀로그램",
  "skin.holo-lime": "라임 홀로그램",
  "skin.holo-gold": "골드 홀로그램",
  "skin.holo-violet": "바이올렛 홀로그램",
  "skin.holo-sunset": "선셋 홀로그램",
  "skin.hybrid-candy": "캔디 하이브리드",
  "skin.hybrid-mint": "민트 하이브리드",
  "skin.holo-matrix": "매트릭스",
  "skin.holo-plasma": "플라즈마",
  "skin.hybrid-glass": "글래스 하이브리드",
  "skin.hybrid-watercolor": "수채화",
};

export const tr: Partial<Record<Key, Message>> = {
  "skin.holo": "Klasik camgöbeği",
  "skin.hybrid": "Hibrit ten",
  "skin.holo-magenta": "Macenta hologram",
  "skin.holo-lime": "Limon yeşili hologram",
  "skin.holo-gold": "Altın hologram",
  "skin.holo-violet": "Mor hologram",
  "skin.holo-sunset": "Gün batımı hologram",
  "skin.hybrid-candy": "Şeker hibrit",
  "skin.hybrid-mint": "Nane hibrit",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plazma",
  "skin.hybrid-glass": "Cam hibrit",
  "skin.hybrid-watercolor": "Sulu boya",
};

export const pl: Partial<Record<Key, Message>> = {
  "skin.holo": "Klasyczny cyjan",
  "skin.hybrid": "Hybrydowa skóra",
  "skin.holo-magenta": "Hologram magenta",
  "skin.holo-lime": "Limonkowy hologram",
  "skin.holo-gold": "Złoty hologram",
  "skin.holo-violet": "Fioletowy hologram",
  "skin.holo-sunset": "Hologram zachodu słońca",
  "skin.hybrid-candy": "Cukierkowa hybryda",
  "skin.hybrid-mint": "Miętowa hybryda",
  "skin.holo-matrix": "Matrix",
  "skin.holo-plasma": "Plazma",
  "skin.hybrid-glass": "Szklana hybryda",
  "skin.hybrid-watercolor": "Akwarela",
};
