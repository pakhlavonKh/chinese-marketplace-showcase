import type { MarketplaceCategory } from "./types"

export const MARKETPLACE_CATEGORIES: Omit<MarketplaceCategory, "productCount">[] = [
  {
    slug: "electronics",
    externalId: "abb-7",
    nameZh: "数码电子",
    nameUz: "Elektronika",
    nameRu: "Электроника",
    descriptionUz:
      "Simsiz quloqchinlar, aqlli soatlar, quvvatlagichlar va periferiya qurilmalari.",
    descriptionRu:
      "Беспроводные наушники, умные часы, зарядные устройства и периферия.",
  },
  {
    slug: "clothing",
    externalId: "abb-10165",
    nameZh: "潮流服饰",
    nameUz: "Kiyim-kechak",
    nameRu: "Одежда",
    descriptionUz:
      "Kundalik va texnik ustki kiyimlar, paxtali xudi va yozgi ko'ylaklar.",
    descriptionRu:
      "Повседневная и технологичная верхняя одежда, худи и лёгкие рубашки.",
  },
  {
    slug: "shoes",
    externalId: "abb-1038378",
    nameZh: "运动鞋靴",
    nameUz: "Poyabzal",
    nameRu: "Обувь",
    descriptionUz:
      "Yugurish krossovkalari, klassik loferlar va suv o'tkazmaydigan botinkalar.",
    descriptionRu:
      "Беговые кроссовки, кожаные лоферы и водонепроницаемые треккинговые ботинки.",
  },
  {
    slug: "home-kitchen",
    externalId: "abb-201547801",
    nameZh: "家居厨电",
    nameUz: "Uy va oshxona",
    nameRu: "Дом и кухня",
    descriptionUz:
      "Kofe qaynatgichlar, aqlli choynaklar va zamonaviy oshxona texnikalari.",
    descriptionRu:
      "Кофеварки, умные чайники и компактная техника для современной кухни.",
  },
  {
    slug: "accessories",
    externalId: "abb-1042954",
    nameZh: "箱包配饰",
    nameUz: "Aksessuarlar",
    nameRu: "Аксессуары",
    descriptionUz:
      "Noutbuk ryukzaklari, quyoshdan himoya ko'zoynaklari va termoslar.",
    descriptionRu:
      "Рюкзаки для ноутбука, поляризационные очки и термосы из стали 316.",
  },
]
