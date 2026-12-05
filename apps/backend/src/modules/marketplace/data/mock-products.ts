import type { RawMarketplaceProduct } from "../providers/types"
import type { MarketplaceCategory } from "../types"

export const MOCK_CATEGORIES: Omit<MarketplaceCategory, "productCount">[] = [
  {
    slug: "electronics",
    externalId: "cat-elec-01",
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
    externalId: "cat-cloth-02",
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
    externalId: "cat-shoes-03",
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
    externalId: "cat-home-04",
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
    externalId: "cat-acc-05",
    nameZh: "箱包配饰",
    nameUz: "Aksessuarlar",
    nameRu: "Аксессуары",
    descriptionUz:
      "Noutbuk ryukzaklari, quyoshdan himoya ko'zoynaklari va termoslar.",
    descriptionRu:
      "Рюкзаки для ноутбука, поляризационные очки и термосы из стали 316.",
  },
]

const SYNC_TS = "2026-12-01T10:00:00.000Z"

export const MOCK_PRODUCTS: RawMarketplaceProduct[] = [
  // ---- ELECTRONICS (4) ----
  {
    id: "mk_elec_baseus_m2s",
    externalId: "748291038412",
    source: "tmall",
    categorySlug: "electronics",
    originalTitleZh: "Baseus倍思 M2s 主动降噪真无线蓝牙耳机 48dB深度降噪 蓝牙5.3",
    originalDescriptionZh:
      "Baseus Bowie M2s 支持48dB主动降噪与通透模式，配备蓝牙5.3芯片与30小时复合续航，支持USB-C快充与双设备连接。",
    titleUz:
      "Baseus Bowie M2s 48dB faol shovqin bostiruvchi simsiz quloqchin (Bluetooth 5.3)",
    descriptionUz:
      "Baseus Bowie M2s quloqchinlari 48 dB gacha faol shovqinni kamaytirish (ANC), shaffoflik rejimi, Bluetooth 5.3 va 30 soatgacha umumiy ishlash vaqtini ta'minlaydi. USB-C tezkor quvvatlash va ikki qurilmaga bir vaqtda ulanish mavjud.",
    titleRu:
      "Беспроводные наушники Baseus Bowie M2s с активным шумоподавлением 48 дБ (Bluetooth 5.3)",
    descriptionRu:
      "Наушники Baseus Bowie M2s поддерживают активное шумоподавление до 48 дБ, режим прозрачности, чип Bluetooth 5.3 и до 30 часов автономной работы с кейсом. Поддержка быстрой зарядки USB-C и одновременного подключения к двум устройствам.",
    images: [
      "/images/products/earbuds-anc.jpg",
      "/images/products/earbuds-anc-detail.jpg",
    ],
    originalPriceCny: 189,
    weightKg: 0.25,
    stockStatus: "in_stock",
    originalUrl: "https://detail.tmall.com/item.htm?id=748291038412",
    variants: [
      {
        externalVariantId: "var_m2s_black",
        sku: "BASEUS-M2S-BLK",
        labelZh: "曜石黑 / 标准版",
        labelUz: "Mat qora / Standart to'plam",
        labelRu: "Матовый чёрный / Стандарт",
        options: [
          {
            nameZh: "颜色",
            nameUz: "Rang",
            nameRu: "Цвет",
            valueZh: "曜石黑",
            valueUz: "Mat qora",
            valueRu: "Матовый чёрный",
          },
        ],
        priceCny: 189,
        stockStatus: "in_stock",
        stockQuantity: 42,
        image: "/images/products/earbuds-anc.jpg",
      },
      {
        externalVariantId: "var_m2s_indigo",
        sku: "BASEUS-M2S-IND",
        labelZh: "星际蓝 / 标准版",
        labelUz: "Indigo ko'k / Standart to'plam",
        labelRu: "Индиго / Стандарт",
        options: [
          {
            nameZh: "颜色",
            nameUz: "Rang",
            nameRu: "Цвет",
            valueZh: "星际蓝",
            valueUz: "Indigo ko'k",
            valueRu: "Индиго",
          },
        ],
        priceCny: 199,
        stockStatus: "in_stock",
        stockQuantity: 18,
        image: "/images/products/earbuds-anc-detail.jpg",
      },
    ],
    specifications: [
      {
        keyZh: "品牌",
        keyUz: "Brend",
        keyRu: "Бренд",
        valueZh: "Baseus",
        valueUz: "Baseus",
        valueRu: "Baseus",
      },
      {
        keyZh: "降噪深度",
        keyUz: "Shovqin bostirish",
        keyRu: "Шумоподавление",
        valueZh: "48dB ANC",
        valueUz: "48 dB ANC",
        valueRu: "48 дБ ANC",
      },
      {
        keyZh: "蓝牙版本",
        keyUz: "Bluetooth",
        keyRu: "Bluetooth",
        valueZh: "Bluetooth 5.3",
        valueUz: "Bluetooth 5.3",
        valueRu: "Bluetooth 5.3",
      },
      {
        keyZh: "接口",
        keyUz: "Port",
        keyRu: "Разъём",
        valueZh: "USB-C",
        valueUz: "USB-C",
        valueRu: "USB-C",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_elec_ugreen_65w",
    externalId: "689104552310",
    source: "1688",
    categorySlug: "electronics",
    originalTitleZh: "UGREEN绿联 65W氮化镓GaN三口快充头 2C1A 适配笔记本手机",
    originalDescriptionZh:
      "UGREEN 65W GaN氮化镓充电器，配备双USB-C与单USB-A接口，支持PD3.0/QC4+/PPS协议，兼容MacBook、ThinkPad及智能手机。",
    titleUz:
      "UGREEN 65W GaN 3-portli tezkor quvvatlagich (2×USB-C + 1×USB-A)",
    descriptionUz:
      "UGREEN 65W GaN texnologiyali ixcham quvvatlagich noutbuk, planshet va smartfonlarni bir vaqtda tezkor quvvatlash imkonini beradi. PD 3.0, QC 4+ va PPS protokollarini qo'llab-quvvatlaydi.",
    titleRu:
      "Зарядное устройство UGREEN 65W GaN на 3 порта (2×USB-C + 1×USB-A)",
    descriptionRu:
      "Компактный сетевой адаптер UGREEN 65W на базе GaN оснащён двумя портами USB-C и одним USB-A. Поддерживает протоколы PD 3.0, QC 4+ и PPS для зарядки ноутбуков и смартфонов.",
    images: ["/images/products/gan-charger.jpg"],
    originalPriceCny: 78,
    weightKg: 0.22,
    stockStatus: "in_stock",
    originalUrl: "https://detail.1688.com/offer/689104552310.html",
    variants: [
      {
        externalVariantId: "var_ugreen_eu",
        sku: "UGREEN-65W-EU",
        labelZh: "欧规插头 / 65W 单头",
        labelUz: "EU vilka (O'zbekiston rozetkasi) / 65W",
        labelRu: "Евровилка (EU) / 65W",
        options: [
          {
            nameZh: "插头规格",
            nameUz: "Vilka turi",
            nameRu: "Тип вилки",
            valueZh: "欧规 EU",
            valueUz: "EU (Standart UZ)",
            valueRu: "EU (Евровилка)",
          },
        ],
        priceCny: 78,
        stockStatus: "in_stock",
        stockQuantity: 120,
      },
      {
        externalVariantId: "var_ugreen_bundle",
        sku: "UGREEN-65W-CABLE",
        labelZh: "欧规插头 + 100W C-C线",
        labelUz: "EU vilka + 100W USB-C kabeli bilan",
        labelRu: "Евровилка + кабель USB-C 100W",
        options: [
          {
            nameZh: "插头规格",
            nameUz: "Vilka turi",
            nameRu: "Тип вилки",
            valueZh: "EU + 100W线",
            valueUz: "EU + 100W kabel",
            valueRu: "EU + кабель 100W",
          },
        ],
        priceCny: 95,
        stockStatus: "in_stock",
        stockQuantity: 64,
      },
    ],
    specifications: [
      {
        keyZh: "型号",
        keyUz: "Model",
        keyRu: "Модель",
        valueZh: "CD244-65W",
        valueUz: "CD244-65W",
        valueRu: "CD244-65W",
      },
      {
        keyZh: "最大功率",
        keyUz: "Maksimal quvvat",
        keyRu: "Макс. мощность",
        valueZh: "65W",
        valueUz: "65 W",
        valueRu: "65 Вт",
      },
      {
        keyZh: "接口配置",
        keyUz: "Portlar",
        keyRu: "Порты",
        valueZh: "2×USB-C + 1×USB-A",
        valueUz: "2×USB-C + 1×USB-A",
        valueRu: "2×USB-C + 1×USB-A",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_elec_redmi_watch4",
    externalId: "761039481205",
    source: "taobao",
    categorySlug: "electronics",
    originalTitleZh: "Xiaomi小米 Redmi Watch 4 AMOLED大屏智能手表 蓝牙通话 GPS防水",
    originalDescriptionZh:
      "Redmi Watch 4 采用1.97英寸60Hz AMOLED屏幕与铝合金中框，支持独立五星GPS定位、蓝牙通话、5ATM防水及最长20天续航。",
    titleUz:
      "Xiaomi Redmi Watch 4 1.97\" AMOLED GPS aqlli soati (5ATM suv o'tkazmas)",
    descriptionUz:
      "Redmi Watch 4 alyuminiy korpus va 60Hz 1.97 dyuymli AMOLED ekran bilan jihozlangan. Bluetooth qo'ng'iroqlari, avtonom GPS, 5ATM suvdan himoya va 20 kungacha batareya quvvati mavjud.",
    titleRu:
      "Умные часы Xiaomi Redmi Watch 4 1.97\" AMOLED с GPS и звонками по Bluetooth",
    descriptionRu:
      "Часы Redmi Watch 4 получили алюминиевую рамку, экран AMOLED 1.97 дюйма (60 Гц), встроенный GPS, звонки по Bluetooth, водозащиту 5ATM и до 20 дней автономности.",
    images: ["/images/products/smartwatch.jpg"],
    originalPriceCny: 249,
    weightKg: 0.3,
    stockStatus: "in_stock",
    originalUrl: "https://item.taobao.com/item.htm?id=761039481205",
    variants: [
      {
        externalVariantId: "var_rw4_graphite",
        sku: "REDMI-W4-GRP",
        labelZh: "典雅黑 / 硅胶表带",
        labelUz: "Grafit qora / Silikon tasma",
        labelRu: "Графитовый чёрный / Силиконовый ремешок",
        options: [
          {
            nameZh: "颜色",
            nameUz: "Rang",
            nameRu: "Цвет",
            valueZh: "典雅黑",
            valueUz: "Grafit qora",
            valueRu: "Графитовый чёрный",
          },
        ],
        priceCny: 249,
        stockStatus: "in_stock",
        stockQuantity: 25,
      },
      {
        externalVariantId: "var_rw4_silver",
        sku: "REDMI-W4-SLV",
        labelZh: "银雪白 / 硅胶表带",
        labelUz: "Kumushrang oq / Silikon tasma",
        labelRu: "Серебристый белый / Силиконовый ремешок",
        options: [
          {
            nameZh: "颜色",
            nameUz: "Rang",
            nameRu: "Цвет",
            valueZh: "银雪白",
            valueUz: "Kumushrang oq",
            valueRu: "Серебристый белый",
          },
        ],
        priceCny: 259,
        stockStatus: "low_stock",
        stockQuantity: 6,
      },
    ],
    specifications: [
      {
        keyZh: "屏幕",
        keyUz: "Displey",
        keyRu: "Экран",
        valueZh: "1.97\" AMOLED 60Hz",
        valueUz: "1.97\" AMOLED 60Hz",
        valueRu: "1.97\" AMOLED 60 Гц",
      },
      {
        keyZh: "防水等级",
        keyUz: "Suvdan himoya",
        keyRu: "Водозащита",
        valueZh: "5ATM",
        valueUz: "5ATM",
        valueRu: "5ATM",
      },
      {
        keyZh: "续航",
        keyUz: "Ishlash vaqti",
        keyRu: "Автономность",
        valueZh: "20天",
        valueUz: "20 kungacha",
        valueRu: "До 20 дней",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_elec_aula_f75",
    externalId: "810459923104",
    source: "pinduoduo",
    categorySlug: "electronics",
    originalTitleZh: "AULA狼蛛 F75 三模无线机械键盘 Gasket结构 热插拔 PBT键帽",
    originalDescriptionZh:
      "AULA F75 75%配列三模无线机械键盘，支持2.4G/蓝牙/有线三模连接，Gasket软弹结构，全键热插拔与4000mAh大电池。",
    titleUz:
      "AULA F75 75% uch rejimli simsiz mexanik klaviatura (Gasket, Hot-Swap)",
    descriptionUz:
      "AULA F75 ixcham 75% mexanik klaviaturasi 2.4 GHz, Bluetooth va simli ulanishni qo'llab-quvvatlaydi. Gasket konstruksiyasi, almashtiriladigan tugmalar (Hot-Swap), PBT keykaplar va 4000 mAh batareyaga ega.",
    titleRu:
      "Механическая беспроводная клавиатура AULA F75 (75%, Gasket, Hot-Swap)",
    descriptionRu:
      "Компактная 75% механическая клавиатура AULA F75 с тремя режимами подключения (2.4 ГГц / Bluetooth / USB-C), мягкой конструкцией Gasket, горячей заменой свитчей и аккумулятором 4000 мА·ч.",
    images: ["/images/products/mech-keyboard.jpg"],
    originalPriceCny: 199,
    weightKg: 1.05,
    stockStatus: "in_stock",
    originalUrl: "https://mobile.yangkeduo.com/goods.html?goods_id=810459923104",
    variants: [
      {
        externalVariantId: "var_f75_indigo",
        sku: "AULA-F75-IND-LIN",
        labelZh: "海盐蓝紫 / 灵动轴V3",
        labelUz: "Indigo-oq / Chiziqli svich V3",
        labelRu: "Индиго-белый / Линейные свитчи V3",
        options: [
          {
            nameZh: "配色",
            nameUz: "Rang",
            nameRu: "Цвет",
            valueZh: "海盐蓝紫",
            valueUz: "Indigo-oq",
            valueRu: "Индиго-белый",
          },
        ],
        priceCny: 199,
        stockStatus: "in_stock",
        stockQuantity: 19,
      },
      {
        externalVariantId: "var_f75_grey",
        sku: "AULA-F75-GRY-TAC",
        labelZh: "冰川灰 / 灰木轴V4",
        labelUz: "Kulrang / Taktil svich V4",
        labelRu: "Ледяной серый / Свитчи V4",
        options: [
          {
            nameZh: "配色",
            nameUz: "Rang",
            nameRu: "Цвет",
            valueZh: "冰川灰",
            valueUz: "Kulrang",
            valueRu: "Серый",
          },
        ],
        priceCny: 215,
        stockStatus: "in_stock",
        stockQuantity: 11,
      },
    ],
    specifications: [
      {
        keyZh: "配列",
        keyUz: "Format",
        keyRu: "Формат",
        valueZh: "75% (80键)",
        valueUz: "75% (80 tugma)",
        valueRu: "75% (80 клавиш)",
      },
      {
        keyZh: "连接方式",
        keyUz: "Ulanish",
        keyRu: "Подключение",
        valueZh: "2.4G / Bluetooth 5.0 / USB-C",
        valueUz: "2.4G / Bluetooth 5.0 / USB-C",
        valueRu: "2.4G / Bluetooth 5.0 / USB-C",
      },
      {
        keyZh: "电池容量",
        keyUz: "Batareya",
        keyRu: "Аккумулятор",
        valueZh: "4000mAh",
        valueUz: "4000 mAh",
        valueRu: "4000 мА·ч",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },

  // ---- CLOTHING (3) ----
  {
    id: "mk_cloth_windbreaker",
    externalId: "732194012881",
    source: "taobao",
    categorySlug: "clothing",
    originalTitleZh: "Camel骆驼 轻量防风防水冲锋衣 男女同款春秋户外夹克",
    originalDescriptionZh:
      "采用三防科技面料，防泼水透气指数5000mm，轻量化压胶拉链设计，适合城市通勤与春秋户外徒步。",
    titleUz:
      "Camel Crown shamol va yomg'irdan himoyalovchi yengil kurtka (5000mm)",
    descriptionUz:
      "Nafas oluvchi va suv o'tkazmaydigan (5000 mm) matodan tikilgan yengil vetrovka. Muhrlangan zamoklari va qulay kapyushoni shahar hamda sayohatlar uchun mos.",
    titleRu:
      "Лёгкая ветрозащитная и водоотталкивающая куртка Camel Crown (5000 мм)",
    descriptionRu:
      "Технологичная куртка-ветровка из дышащей мембранной ткани с влагозащитой 5000 мм, проклеенными молниями и капюшоном. Подходит для города и весенне-осенних поездок.",
    images: ["/images/products/windbreaker-jacket.jpg"],
    originalPriceCny: 168,
    weightKg: 0.55,
    stockStatus: "in_stock",
    originalUrl: "https://item.taobao.com/item.htm?id=732194012881",
    variants: [
      {
        externalVariantId: "var_wb_m",
        sku: "CAMEL-WB-NVY-M",
        labelZh: "深海蓝 / M码",
        labelUz: "To'q ko'k / M o'lcham",
        labelRu: "Тёмно-синий / Размер M",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "M",
            valueUz: "M",
            valueRu: "M",
          },
        ],
        priceCny: 168,
        stockStatus: "in_stock",
        stockQuantity: 28,
      },
      {
        externalVariantId: "var_wb_l",
        sku: "CAMEL-WB-NVY-L",
        labelZh: "深海蓝 / L码",
        labelUz: "To'q ko'k / L o'lcham",
        labelRu: "Тёмно-синий / Размер L",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "L",
            valueUz: "L",
            valueRu: "L",
          },
        ],
        priceCny: 168,
        stockStatus: "in_stock",
        stockQuantity: 34,
      },
      {
        externalVariantId: "var_wb_xl",
        sku: "CAMEL-WB-NVY-XL",
        labelZh: "深海蓝 / XL码",
        labelUz: "To'q ko'k / XL o'lcham",
        labelRu: "Тёмно-синий / Размер XL",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "XL",
            valueUz: "XL",
            valueRu: "XL",
          },
        ],
        priceCny: 175,
        stockStatus: "in_stock",
        stockQuantity: 16,
      },
    ],
    specifications: [
      {
        keyZh: "面料",
        keyUz: "Material",
        keyRu: "Материал",
        valueZh: "100% 聚酯纤维防泼水膜",
        valueUz: "100% poliester membrana",
        valueRu: "100% полиэстер с мембраной",
      },
      {
        keyZh: "防水等级",
        keyUz: "Suvga chidamlilik",
        keyRu: "Водонепроницаемость",
        valueZh: "5000mm",
        valueUz: "5000 mm",
        valueRu: "5000 мм",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_cloth_hoodie_420g",
    externalId: "674412098311",
    source: "1688",
    categorySlug: "clothing",
    originalTitleZh: "420克重磅精梳纯棉落肩宽松连帽卫衣 男女四季款",
    originalDescriptionZh:
      "420g/m² 高支精梳棉毛圈面料，双层立体帽型，螺纹袖口不易变形，适合日常叠穿与定制。",
    titleUz:
      "420 g/m² zichlikdagi 100% taroqlangan paxta keng xudi",
    descriptionUz:
      "420 g/m² qalinlikdagi tabiiy paxta matodan tayyorlangan keng bichimli xudi. Ikki qavatli kapyushon va shaklni saqlaydigan manjetlarga ega.",
    titleRu:
      "Плотный хлопковый худи оверсайз 420 г/м² из гребенного хлопка",
    descriptionRu:
      "Худи свободного кроя из плотного натурального хлопка 420 г/м². Двухслойный капюшон и эластичные манжеты не теряют форму после стирки.",
    images: ["/images/products/cotton-hoodie.jpg"],
    originalPriceCny: 92,
    weightKg: 0.72,
    stockStatus: "in_stock",
    originalUrl: "https://detail.1688.com/offer/674412098311.html",
    variants: [
      {
        externalVariantId: "var_hd_m",
        sku: "HOODIE-420G-GRY-M",
        labelZh: "麻灰 / M码",
        labelUz: "Kulrang melanj / M o'lcham",
        labelRu: "Серый меланж / Размер M",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "M",
            valueUz: "M",
            valueRu: "M",
          },
        ],
        priceCny: 92,
        stockStatus: "in_stock",
        stockQuantity: 85,
      },
      {
        externalVariantId: "var_hd_l",
        sku: "HOODIE-420G-GRY-L",
        labelZh: "麻灰 / L码",
        labelUz: "Kulrang melanj / L o'lcham",
        labelRu: "Серый меланж / Размер L",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "L",
            valueUz: "L",
            valueRu: "L",
          },
        ],
        priceCny: 92,
        stockStatus: "in_stock",
        stockQuantity: 74,
      },
      {
        externalVariantId: "var_hd_xl",
        sku: "HOODIE-420G-GRY-XL",
        labelZh: "麻灰 / XL码",
        labelUz: "Kulrang melanj / XL o'lcham",
        labelRu: "Серый меланж / Размер XL",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "XL",
            valueUz: "XL",
            valueRu: "XL",
          },
        ],
        priceCny: 96,
        stockStatus: "in_stock",
        stockQuantity: 40,
      },
    ],
    specifications: [
      {
        keyZh: "克重",
        keyUz: "Mato zichligi",
        keyRu: "Плотность",
        valueZh: "420g/m²",
        valueUz: "420 g/m²",
        valueRu: "420 г/м²",
      },
      {
        keyZh: "成分",
        keyUz: "Tarkibi",
        keyRu: "Состав",
        valueZh: "100% 精梳棉",
        valueUz: "100% paxta",
        valueRu: "100% хлопок",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_cloth_linen_shirt",
    externalId: "789112340019",
    source: "tmall",
    categorySlug: "clothing",
    originalTitleZh: "Semir森马 棉麻透气长袖衬衫 男士夏季商务休闲衬衣",
    originalDescriptionZh:
      "55%亚麻混纺45%精梳棉，亲肤透气不易闷热，免烫微弹剪裁，适合职场与日常休闲穿着。",
    titleUz:
      "Semir paxta va zig'ir tolali nafas oluvchi erkaklar ko'ylagi",
    descriptionUz:
      "55% tabiiy zig'ir (lyon) va 45% paxta aralashmasidan tayyorlangan yengil erkaklar ko'ylagi. Issiq havo uchun juda qulay va klassik ko'rinishga ega.",
    titleRu:
      "Дышащая мужская рубашка Semir из хлопка и льна с длинным рукавом",
    descriptionRu:
      "Лёгкая мужская рубашка из смеси 55% льна и 45% гребенного хлопка. Отлично пропускает воздух и подходит для офиса и повседневного стиля.",
    images: ["/images/products/linen-shirt.jpg"],
    originalPriceCny: 135,
    weightKg: 0.35,
    stockStatus: "in_stock",
    originalUrl: "https://detail.tmall.com/item.htm?id=789112340019",
    variants: [
      {
        externalVariantId: "var_ln_m",
        sku: "SEMIR-LN-WHT-M",
        labelZh: "米白色 / M码",
        labelUz: "Sutrang oq / M o'lcham",
        labelRu: "Молочно-белый / Размер M",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "M",
            valueUz: "M",
            valueRu: "M",
          },
        ],
        priceCny: 135,
        stockStatus: "in_stock",
        stockQuantity: 22,
      },
      {
        externalVariantId: "var_ln_l",
        sku: "SEMIR-LN-WHT-L",
        labelZh: "米白色 / L码",
        labelUz: "Sutrang oq / L o'lcham",
        labelRu: "Молочно-белый / Размер L",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "L",
            valueUz: "L",
            valueRu: "L",
          },
        ],
        priceCny: 135,
        stockStatus: "in_stock",
        stockQuantity: 30,
      },
    ],
    specifications: [
      {
        keyZh: "材质",
        keyUz: "Tarkibi",
        keyRu: "Состав",
        valueZh: "55% 亚麻 / 45% 棉",
        valueUz: "55% zig'ir / 45% paxta",
        valueRu: "55% лён / 45% хлопок",
      },
      {
        keyZh: "品牌",
        keyUz: "Brend",
        keyRu: "Бренд",
        valueZh: "Semir",
        valueUz: "Semir",
        valueRu: "Semir",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },

  // ---- SHOES (3) ----
  {
    id: "mk_shoes_lining_run",
    externalId: "795400182734",
    source: "taobao",
    categorySlug: "shoes",
    originalTitleZh: "Li-Ning李宁 越影轻弹透气跑步鞋 减震防滑男款运动鞋",
    originalDescriptionZh:
      "李宁中底轻弹科技泡棉，一体飞织透气鞋面，耐磨橡胶大底，适合日常5–15公里慢跑与通勤行走。",
    titleUz:
      "Li-Ning Yueying yengil va nafas oluvchi yugurish krossovkasi",
    descriptionUz:
      "Li-Ning amortizatsiya texnologiyali taglik va havo o'tkazuvchi to'qima ustki qismga ega yugurish krossovkasi. Kundalik yugurish va uzoq yurish uchun qulay.",
    titleRu:
      "Лёгкие дышащие беговые кроссовки Li-Ning Yueying с амортизацией",
    descriptionRu:
      "Беговые кроссовки Li-Ning с упругой промежуточной подошвой, бесшовным дышащим верхом и износостойким протектором. Оптимальны для пробежек и повседневной ходьбы.",
    images: [
      "/images/products/running-sneakers.jpg",
      "/images/products/running-sneakers-detail.jpg",
    ],
    originalPriceCny: 215,
    weightKg: 0.78,
    stockStatus: "in_stock",
    originalUrl: "https://item.taobao.com/item.htm?id=795400182734",
    variants: [
      {
        externalVariantId: "var_ln_41",
        sku: "LINING-YUE-41",
        labelZh: "云白灰 / EU 41",
        labelUz: "Oq-kulrang / EU 41",
        labelRu: "Бело-серый / EU 41",
        options: [
          {
            nameZh: "鞋码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 41",
            valueUz: "41",
            valueRu: "41",
          },
        ],
        priceCny: 215,
        stockStatus: "in_stock",
        stockQuantity: 14,
      },
      {
        externalVariantId: "var_ln_42",
        sku: "LINING-YUE-42",
        labelZh: "云白灰 / EU 42",
        labelUz: "Oq-kulrang / EU 42",
        labelRu: "Бело-серый / EU 42",
        options: [
          {
            nameZh: "鞋码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 42",
            valueUz: "42",
            valueRu: "42",
          },
        ],
        priceCny: 215,
        stockStatus: "in_stock",
        stockQuantity: 21,
      },
      {
        externalVariantId: "var_ln_43",
        sku: "LINING-YUE-43",
        labelZh: "云白灰 / EU 43",
        labelUz: "Oq-kulrang / EU 43",
        labelRu: "Бело-серый / EU 43",
        options: [
          {
            nameZh: "鞋码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 43",
            valueUz: "43",
            valueRu: "43",
          },
        ],
        priceCny: 225,
        stockStatus: "low_stock",
        stockQuantity: 5,
      },
    ],
    specifications: [
      {
        keyZh: "品牌",
        keyUz: "Brend",
        keyRu: "Бренд",
        valueZh: "Li-Ning",
        valueUz: "Li-Ning",
        valueRu: "Li-Ning",
      },
      {
        keyZh: "单只重量",
        keyUz: "Vazni (1 dona)",
        keyRu: "Вес (1 шт.)",
        valueZh: "约265g (EU42)",
        valueUz: "~265 g (EU42)",
        valueRu: "~265 г (EU42)",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_shoes_camel_loafers",
    externalId: "702391882401",
    source: "tmall",
    categorySlug: "shoes",
    originalTitleZh: "Camel骆驼 头层牛皮男士休闲乐福鞋 一脚蹬透气皮鞋",
    originalDescriptionZh:
      "精选头层荔枝纹牛皮鞋面，猪皮透气内里，轻质橡胶软底，适合商务休闲与日常驾驶穿着。",
    titleUz:
      "Camel tabiiy charmdan tikilgan erkaklar klassik lofer tuflisi",
    descriptionUz:
      "Yuqori sifatli tabiiy charmdan ishlangan, yumshoq rezina taglikli va qulay slip-on konstruksiyali erkaklar lofer tuflisi.",
    titleRu:
      "Мужские кожаные лоферы Camel из натуральной кожи с мягкой подошвой",
    descriptionRu:
      "Повседневные мужские лоферы из натуральной зернистой кожи с дышащей подкладкой и гибкой резиновой подошвой.",
    images: ["/images/products/leather-loafers.jpg"],
    originalPriceCny: 268,
    weightKg: 0.9,
    stockStatus: "in_stock",
    originalUrl: "https://detail.tmall.com/item.htm?id=702391882401",
    variants: [
      {
        externalVariantId: "var_loaf_41",
        sku: "CAMEL-LOAF-BRN-41",
        labelZh: "深咖色 / EU 41",
        labelUz: "To'q jigarrang / EU 41",
        labelRu: "Тёмно-коричневый / EU 41",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 41",
            valueUz: "41",
            valueRu: "41",
          },
        ],
        priceCny: 268,
        stockStatus: "in_stock",
        stockQuantity: 15,
      },
      {
        externalVariantId: "var_loaf_42",
        sku: "CAMEL-LOAF-BRN-42",
        labelZh: "深咖色 / EU 42",
        labelUz: "To'q jigarrang / EU 42",
        labelRu: "Тёмно-коричневый / EU 42",
        options: [
          {
            nameZh: "尺码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 42",
            valueUz: "42",
            valueRu: "42",
          },
        ],
        priceCny: 268,
        stockStatus: "in_stock",
        stockQuantity: 18,
      },
    ],
    specifications: [
      {
        keyZh: "鞋面材质",
        keyUz: "Ustki material",
        keyRu: "Материал верха",
        valueZh: "头层牛皮",
        valueUz: "Tabiiy qoramol charmi",
        valueRu: "Натуральная кожа",
      },
      {
        keyZh: "鞋底",
        keyUz: "Taglik",
        keyRu: "Подошва",
        valueZh: "防滑橡胶底",
        valueUz: "Sirpanmaydigan rezina",
        valueRu: "Нескользящая резина",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_shoes_xtep_trail",
    externalId: "842100994123",
    source: "pinduoduo",
    categorySlug: "shoes",
    originalTitleZh: "XTEP特步 户外防水登山徒步鞋 防滑锯齿大底耐磨鞋",
    originalDescriptionZh:
      "特步全地形防泼水登山靴，搭载防滑深齿大底与防撞鞋头设计，适应雨雪湿滑路面与山地徒步。",
    titleUz:
      "Xtep suv o'tkazmaydigan tog' va sayohat botinkasi (sirpanishga qarshi)",
    descriptionUz:
      "Xtep treking botinkalari chuqur protektorli taglik, mustahkamlangan burun qismi va namlikdan himoya qoplamasi bilan tog' va sovuq mavsum uchun mo'ljallangan.",
    titleRu:
      "Треккинговые водонепроницаемые ботинки Xtep с агрессивным протектором",
    descriptionRu:
      "Всепогодные походные ботинки Xtep с глубоким противоскользящим протектором, защищённым мыском и влагозащитной мембраной.",
    images: ["/images/products/trail-boots.svg"],
    originalPriceCny: 185,
    weightKg: 1.15,
    stockStatus: "in_stock",
    originalUrl: "https://mobile.yangkeduo.com/goods.html?goods_id=842100994123",
    variants: [
      {
        externalVariantId: "var_xtep_42",
        sku: "XTEP-TRL-OLV-42",
        labelZh: "军绿灰 / EU 42",
        labelUz: "Zaytun-kulrang / EU 42",
        labelRu: "Оливково-серый / EU 42",
        options: [
          {
            nameZh: "鞋码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 42",
            valueUz: "42",
            valueRu: "42",
          },
        ],
        priceCny: 185,
        stockStatus: "in_stock",
        stockQuantity: 12,
      },
      {
        externalVariantId: "var_xtep_44",
        sku: "XTEP-TRL-OLV-44",
        labelZh: "军绿灰 / EU 44",
        labelUz: "Zaytun-kulrang / EU 44",
        labelRu: "Оливково-серый / EU 44",
        options: [
          {
            nameZh: "鞋码",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "EU 44",
            valueUz: "44",
            valueRu: "44",
          },
        ],
        priceCny: 192,
        stockStatus: "low_stock",
        stockQuantity: 4,
      },
    ],
    specifications: [
      {
        keyZh: "品牌",
        keyUz: "Brend",
        keyRu: "Бренд",
        valueZh: "XTEP",
        valueUz: "XTEP",
        valueRu: "XTEP",
      },
      {
        keyZh: "适用场景",
        keyUz: "Mo'ljal",
        keyRu: "Назначение",
        valueZh: "山地徒步 / 户外防滑",
        valueUz: "Tog' sayohati / Qish-kuz",
        valueRu: "Треккинг / Походы",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },

  // ---- HOME & KITCHEN (3) ----
  {
    id: "mk_home_bear_espresso",
    externalId: "1600984122910",
    source: "alibaba",
    categorySlug: "home-kitchen",
    originalTitleZh: "Bear小熊 20Bar意式半自动浓缩咖啡机 不锈钢拉丝机身 蒸汽奶泡",
    originalDescriptionZh:
      "Bear 20Bar高压萃取家用半自动咖啡机，1350W快速加热系统，配备不锈钢蒸汽奶泡管与1.5L可拆卸水箱。",
    titleUz:
      "Bear 20-Bar zanglamas po'latdan ixcham espresso kofe qaynatgichi (1350W)",
    descriptionUz:
      "Bear yarim avtomatik espresso apparati 20 Bar bosim, 1350W tezkor isitish, kapuchino ko'pik chiqargich trubkasi va 1.5 litrlik yechiladigan suv idishi bilan jihozlangan.",
    titleRu:
      "Компактная рожковая кофеварка Bear 20 Бар из нержавеющей стали (1350 Вт)",
    descriptionRu:
      "Полуавтоматическая кофеварка Bear с давлением 20 Бар, мощностью 1350 Вт, паровым капучинатором для молочной пенки и съёмным резервуаром для воды 1.5 л.",
    images: ["/images/products/espresso-maker.jpg"],
    originalPriceCny: 420,
    weightKg: 3.4,
    stockStatus: "in_stock",
    originalUrl: "https://www.alibaba.com/product-detail/Bear-20Bar-Espresso_1600984122910.html",
    variants: [
      {
        externalVariantId: "var_esp_220v",
        sku: "BEAR-ESP-20BAR-220V",
        labelZh: "不锈钢银黑 / 220V 欧规",
        labelUz: "Po'lat kumush / 220V EU vilka",
        labelRu: "Нержавеющая сталь / 220В EU",
        options: [
          {
            nameZh: "电压规格",
            nameUz: "Kuchlanish",
            nameRu: "Питание",
            valueZh: "220V EU",
            valueUz: "220V (O'zbekiston)",
            valueRu: "220В (Евровилка)",
          },
        ],
        priceCny: 420,
        stockStatus: "in_stock",
        stockQuantity: 9,
      },
    ],
    specifications: [
      {
        keyZh: "泵压",
        keyUz: "Nasos bosimi",
        keyRu: "Давление помпы",
        valueZh: "20 Bar",
        valueUz: "20 Bar",
        valueRu: "20 Бар",
      },
      {
        keyZh: "功率",
        keyUz: "Quvvat",
        keyRu: "Мощность",
        valueZh: "1350W / 220V",
        valueUz: "1350 W / 220 V",
        valueRu: "1350 Вт / 220 В",
      },
      {
        keyZh: "水箱容量",
        keyUz: "Suv idishi",
        keyRu: "Резервуар",
        valueZh: "1.5L",
        valueUz: "1.5 L",
        valueRu: "1.5 л",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_home_mijia_kettle",
    externalId: "745812903441",
    source: "tmall",
    categorySlug: "home-kitchen",
    originalTitleZh: "Xiaomi米家 恒温电水壶2 Pro 1.5L 304不锈钢 智能数显保温",
    originalDescriptionZh:
      "米家恒温电水壶2 Pro，1800W大功率快速烧水，支持45°C–90°C多档恒温调节与LED实时数显。",
    titleUz:
      "Xiaomi Mijia Pro 1.5L haroratni saqlovchi aqlli elektr choynak (1800W)",
    descriptionUz:
      "304 oziq-ovqat po'latidan yasalgan 1.5L sig'imli Mijia choynagi 1800W quvvatda tez qaynatadi hamda 45°C dan 90°C gacha haroratni ushlab turadi.",
    titleRu:
      "Умный терморегулируемый электрочайник Xiaomi Mijia Pro 1.5 л (1800 Вт)",
    descriptionRu:
      "Электрочайник Xiaomi Mijia 1.5 л с внутренней колбой из стали 304, мощностью 1800 Вт, OLED-индикатором температуры и режимами поддержания тепла от 45°C до 90°C.",
    images: ["/images/products/smart-kettle.svg"],
    originalPriceCny: 145,
    weightKg: 1.4,
    stockStatus: "in_stock",
    originalUrl: "https://detail.tmall.com/item.htm?id=745812903441",
    variants: [
      {
        externalVariantId: "var_ktl_wht",
        sku: "MIJIA-KTL-PRO-15L",
        labelZh: "简约白 / 1.5L",
        labelUz: "Mat oq / 1.5 L",
        labelRu: "Белый матовый / 1.5 л",
        options: [
          {
            nameZh: "容量",
            nameUz: "Sig'im",
            nameRu: "Объём",
            valueZh: "1.5L",
            valueUz: "1.5 L",
            valueRu: "1.5 л",
          },
        ],
        priceCny: 145,
        stockStatus: "in_stock",
        stockQuantity: 31,
      },
    ],
    specifications: [
      {
        keyZh: "内胆材质",
        keyUz: "Ichki material",
        keyRu: "Внутренняя колба",
        valueZh: "304 食品级不锈钢",
        valueUz: "304 zanglamas po'lat",
        valueRu: "Нержавеющая сталь 304",
      },
      {
        keyZh: "额定功率",
        keyUz: "Quvvat",
        keyRu: "Мощность",
        valueZh: "1800W",
        valueUz: "1800 W",
        valueRu: "1800 Вт",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_home_midea_airfryer",
    externalId: "691283440192",
    source: "1688",
    categorySlug: "home-kitchen",
    originalTitleZh: "Midea美的 4.5L可视窗空气炸锅 家用智能触控无油多功能炸锅",
    originalDescriptionZh:
      "Midea 4.5升大视窗免翻面空气炸锅，1500W热风立体循环，80°C–200°C精准控温，可拆卸不粘烤篮。",
    titleUz:
      "Midea 4.5L shaffof oynali raqamli aerogril (1500W, yog'siz pishirish)",
    descriptionUz:
      "Midea 4.5 litrli aerogril old oynasi orqali taomni ochmasdan kuzatish imkonini beradi. 1500W issiq havo aylanishi va 80°C–200°C sensorli boshqaruvga ega.",
    titleRu:
      "Аэрогриль Midea 4.5 л со смотровым окном и сенсорным управлением (1500 Вт)",
    descriptionRu:
      "Аэрогриль Midea объёмом 4.5 л оснащён прозрачным смотровым окном, циркуляцией горячего воздуха 1500 Вт, точным контролем 80°C–200°C и съёмной антипригарной чашей.",
    images: ["/images/products/air-fryer.svg"],
    originalPriceCny: 235,
    weightKg: 4.1,
    stockStatus: "in_stock",
    originalUrl: "https://detail.1688.com/offer/691283440192.html",
    variants: [
      {
        externalVariantId: "var_af_45l",
        sku: "MIDEA-AF-45L-CREAM",
        labelZh: "奶白色 / 4.5L 可视款",
        labelUz: "Qaymoqrang oq / 4.5 L",
        labelRu: "Кремово-белый / 4.5 л",
        options: [
          {
            nameZh: "容量",
            nameUz: "Sig'im",
            nameRu: "Объём",
            valueZh: "4.5L",
            valueUz: "4.5 L",
            valueRu: "4.5 л",
          },
        ],
        priceCny: 235,
        stockStatus: "in_stock",
        stockQuantity: 14,
      },
    ],
    specifications: [
      {
        keyZh: "容量",
        keyUz: "Hajmi",
        keyRu: "Объём",
        valueZh: "4.5L",
        valueUz: "4.5 L",
        valueRu: "4.5 л",
      },
      {
        keyZh: "温度范围",
        keyUz: "Harorat",
        keyRu: "Диапазон температур",
        valueZh: "80°C–200°C",
        valueUz: "80°C–200°C",
        valueRu: "80°C–200°C",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },

  // ---- ACCESSORIES (3) ----
  {
    id: "mk_acc_bange_backpack",
    externalId: "1600829104431",
    source: "alibaba",
    categorySlug: "accessories",
    originalTitleZh: "BANGE 15.6寸防泼水商务笔记本双肩包 外置USB充电口",
    originalDescriptionZh:
      "BANGE 多功能城市通勤背包，支持15.6英寸笔记本电脑独立保护仓，高密度防泼水牛津布与YKK顺滑拉链。",
    titleUz:
      "BANGE 15.6\" suv o'tkazmaydigan biznes va noutbuk ryukzagi (USB portli)",
    descriptionUz:
      "15.6 dyuymli noutbuk uchun yumshoq bo'linmaga, tashqi USB ulagichiga va YKK zamoklariga ega mustahkam ryukzak.",
    titleRu:
      "Водоотталкивающий рюкзак для ноутбука BANGE 15.6\" с внешним USB-портом",
    descriptionRu:
      "Городской деловой рюкзак BANGE с отдельным мягким отсеком для ноутбука до 15.6 дюйма, плотной водоотталкивающей тканью Оксфорд и молниями YKK.",
    images: ["/images/products/laptop-backpack.jpg"],
    originalPriceCny: 118,
    weightKg: 0.95,
    stockStatus: "in_stock",
    originalUrl: "https://www.alibaba.com/product-detail/BANGE-Laptop-Backpack_1600829104431.html",
    variants: [
      {
        externalVariantId: "var_bp_156",
        sku: "BANGE-BP-156-CHR",
        labelZh: "碳灰色 / 15.6寸常规版",
        labelUz: "To'q kulrang / 15.6\"",
        labelRu: "Тёмно-серый / 15.6\"",
        options: [
          {
            nameZh: "尺寸",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "15.6寸 (24L)",
            valueUz: "15.6\" (24 L)",
            valueRu: "15.6\" (24 л)",
          },
        ],
        priceCny: 118,
        stockStatus: "in_stock",
        stockQuantity: 45,
      },
      {
        externalVariantId: "var_bp_173",
        sku: "BANGE-BP-173-EXP",
        labelZh: "碳灰色 / 17.3寸扩容版",
        labelUz: "To'q kulrang / 17.3\" kengayadigan",
        labelRu: "Тёмно-серый / 17.3\" расширяемый",
        options: [
          {
            nameZh: "尺寸",
            nameUz: "O'lcham",
            nameRu: "Размер",
            valueZh: "17.3寸 (32L)",
            valueUz: "17.3\" (32 L)",
            valueRu: "17.3\" (32 л)",
          },
        ],
        priceCny: 142,
        stockStatus: "in_stock",
        stockQuantity: 20,
      },
    ],
    specifications: [
      {
        keyZh: "笔记本尺寸",
        keyUz: "Noutbuk sig'imi",
        keyRu: "Отсек для ноутбука",
        valueZh: "15.6\" / 17.3\"",
        valueUz: "15.6\" gacha",
        valueRu: "До 15.6\"",
      },
      {
        keyZh: "拉链",
        keyUz: "Zamok",
        keyRu: "Молнии",
        valueZh: "YKK",
        valueUz: "YKK",
        valueRu: "YKK",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_acc_polarized_glasses",
    externalId: "729100384912",
    source: "taobao",
    categorySlug: "accessories",
    originalTitleZh: "航空铝镁合金偏光太阳镜 UV400防眩光驾驶墨镜",
    originalDescriptionZh:
      "采用TAC高清偏光镜片与轻质铝镁合金镜架，有效阻隔99%紫外线与路面强光反射，仅重24g。",
    titleUz:
      "Aviatsiya alyuminiy romli UV400 qutblangan quyosh ko'zoynagi",
    descriptionUz:
      "TAC qutblangan linzalar yorqin quyosh va yo'l akslanishini kamaytiradi. Yengil (24 g) alyuminiy-magniy rom haydovchilar va kundalik yurish uchun qulay.",
    titleRu:
      "Поляризационные солнцезащитные очки UV400 в оправе из авиационного алюминия",
    descriptionRu:
      "Поляризационные линзы TAC блокируют 99% ультрафиолета и дорожные блики. Сверхлёгкая оправа из алюминиево-магниевого сплава весит всего 24 г.",
    images: ["/images/products/polarized-sunglasses.jpg"],
    originalPriceCny: 89,
    weightKg: 0.18,
    stockStatus: "in_stock",
    originalUrl: "https://item.taobao.com/item.htm?id=729100384912",
    variants: [
      {
        externalVariantId: "var_sg_blk",
        sku: "UV400-ALU-MATBLK",
        labelZh: "哑光黑 / 偏光灰片 + 眼镜盒",
        labelUz: "Mat qora / Qutblangan kulrang linza + g'ilof",
        labelRu: "Матовый чёрный / Серые поляризационные + футляр",
        options: [
          {
            nameZh: "款式",
            nameUz: "Model",
            nameRu: "Модель",
            valueZh: "哑光黑",
            valueUz: "Mat qora",
            valueRu: "Матовый чёрный",
          },
        ],
        priceCny: 89,
        stockStatus: "in_stock",
        stockQuantity: 36,
      },
    ],
    specifications: [
      {
        keyZh: "防护等级",
        keyUz: "Himoya",
        keyRu: "Защита",
        valueZh: "UV400 Polarized",
        valueUz: "UV400 Polarized",
        valueRu: "UV400 Polarized",
      },
      {
        keyZh: "重量",
        keyUz: "Vazni",
        keyRu: "Вес",
        valueZh: "24g",
        valueUz: "24 g",
        valueRu: "24 г",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
  {
    id: "mk_acc_thermos_316",
    externalId: "831048291033",
    source: "pinduoduo",
    categorySlug: "accessories",
    originalTitleZh: "316医用级不锈钢真空保温杯 750ml 户外车载便携水壶",
    originalDescriptionZh:
      "316不锈钢内胆双层真空锁温，24小时长效保温保冷，磨砂防滑杯身与防漏密封盖。",
    titleUz:
      "316 zanglamas po'latdan 750ml vakuum termos (24 soat issiq/sovuq)",
    descriptionUz:
      "Ikki qavatli vakuum izolyatsiyasi va 316 po'lat ichki devori ichimlik haroratini 24 soatgacha saqlaydi. Avtomobil va safarlar uchun qulay qopqoq bilan.",
    titleRu:
      "Вакуумный термос из стали 316 на 750 мл (держит тепло и холод до 24 часов)",
    descriptionRu:
      "Колба из коррозионностойкой стали 316 с двойной вакуумной изоляцией сохраняет температуру напитков до 24 часов. Матовое покрытие и герметичная крышка.",
    images: ["/images/products/insulated-flask.jpg"],
    originalPriceCny: 58,
    weightKg: 0.42,
    stockStatus: "in_stock",
    originalUrl: "https://mobile.yangkeduo.com/goods.html?goods_id=831048291033",
    variants: [
      {
        externalVariantId: "var_th_750",
        sku: "THERMOS-316-750-IND",
        labelZh: "靛青灰 / 750ml",
        labelUz: "Indigo-kulrang / 750 ml",
        labelRu: "Индиго-сланец / 750 мл",
        options: [
          {
            nameZh: "容量",
            nameUz: "Hajm",
            nameRu: "Объём",
            valueZh: "750ml",
            valueUz: "750 ml",
            valueRu: "750 мл",
          },
        ],
        priceCny: 58,
        stockStatus: "in_stock",
        stockQuantity: 54,
      },
      {
        externalVariantId: "var_th_1000",
        sku: "THERMOS-316-1000-IND",
        labelZh: "靛青灰 / 1000ml",
        labelUz: "Indigo-kulrang / 1000 ml",
        labelRu: "Индиго-сланец / 1000 мл",
        options: [
          {
            nameZh: "容量",
            nameUz: "Hajm",
            nameRu: "Объём",
            valueZh: "1000ml",
            valueUz: "1000 ml",
            valueRu: "1000 мл",
          },
        ],
        priceCny: 72,
        stockStatus: "in_stock",
        stockQuantity: 28,
      },
    ],
    specifications: [
      {
        keyZh: "内胆材质",
        keyUz: "Po'lat turi",
        keyRu: "Марка стали",
        valueZh: "SUS 316",
        valueUz: "SUS 316",
        valueRu: "SUS 316",
      },
      {
        keyZh: "保温时长",
        keyUz: "Saqlash vaqti",
        keyRu: "Сохранение тепла",
        valueZh: "24小时",
        valueUz: "24 soat",
        valueRu: "24 часа",
      },
    ],
    isDemo: true,
    providerName: "mock",
    lastSyncedAt: SYNC_TS,
  },
]
