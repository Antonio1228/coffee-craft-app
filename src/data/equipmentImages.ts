import { ImageSourcePropType } from "react-native";

export type EquipmentInfo = {
  source?: ImageSourcePropType;
  emoji: string;
  tint?: "light" | "dark";
  description: string;
  category: "tool" | "ingredient";
  alternatives?: string[];
};

type EquipmentRule = {
  keywords: string[];
  info: EquipmentInfo;
};

const infos = {
  dripper: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9f/Die_Chemex_6_Cup.jpg/960px-Die_Chemex_6_Cup.jpg",
    },
    emoji: "☕",
    description: "控制水流與萃取節奏，讓手沖或浸泡式做法更穩定。",
    category: "tool" as const,
    alternatives: ["V60、Kalita、Clever 或 Hario Switch 都可依配方替換"],
  },
  filter: {
    source: require("../../assets/equipment/filter.jpg"),
    emoji: "🧻",
    description: "負責攔住咖啡渣，讓杯中口感更乾淨，也會影響流速。",
    category: "tool" as const,
    alternatives: ["同尺寸濾紙或乾淨濾布通常都能替代"],
  },
  kettle: {
    source: require("../../assets/equipment/kettle.jpg"),
    emoji: "🫖",
    description: "用來穩定注水，尤其細口壺更適合手沖控制水柱。",
    category: "tool" as const,
    alternatives: ["一般熱水壺也能用，先用小水流慢慢倒就好"],
  },
  scale: {
    source: require("../../assets/equipment/scale.jpg"),
    emoji: "⚖️",
    description: "幫你把粉量、水量和冰量抓準，重現同一杯的關鍵。",
    category: "tool" as const,
    alternatives: ["沒有咖啡秤時，可先用一般電子秤代替"],
  },
  frenchPress: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/French_press_2020.jpg/960px-French_press_2020.jpg",
    },
    emoji: "☕",
    description: "浸泡完成後直接壓濾，做出油脂感較明顯、厚實的咖啡。",
    category: "tool" as const,
    alternatives: ["沒有法壓壺時，可改用 Clever 或浸泡式濾杯做近似風格"],
  },
  aeropress: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/2015_AeroPress_and_2020_AeroPress_Go.jpg/960px-2015_AeroPress_and_2020_AeroPress_Go.jpg",
    },
    emoji: "☕",
    description: "結合浸泡與加壓，做法靈活，適合快速做出乾淨又有層次的咖啡。",
    category: "tool" as const,
    alternatives: ["沒有 AeroPress 時，可先用法壓壺或手沖模擬清爽路線"],
  },
  coldbrew: {
    source: require("../../assets/equipment/refrigerator.jpg"),
    emoji: "🧊",
    description: "冷萃或冰滴相關器具，讓咖啡在低溫下慢慢萃取出甜感。",
    category: "tool" as const,
    alternatives: ["密封罐加濾袋也能做出簡單冷萃版本"],
  },
  espressoMachine: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Rocket_silver_metal_espresso_machine_on_table.jpg/960px-Rocket_silver_metal_espresso_machine_on_table.jpg",
    },
    emoji: "⚡",
    description: "用高壓快速萃取濃縮咖啡，是義式與奶咖配方的核心設備。",
    category: "tool" as const,
    alternatives: ["沒有義式機時，可用摩卡壺做出接近的濃厚基底"],
  },
  grinder: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Coffee_grinder_BW_2025-08-17_14-47-13.jpg/960px-Coffee_grinder_BW_2025-08-17_14-47-13.jpg",
    },
    emoji: "⚙️",
    description: "把咖啡豆磨成適合的粗細，不同研磨度會直接影響萃取速度。",
    category: "tool" as const,
    alternatives: ["可請店家代磨，但新鮮度與調整彈性會少一些"],
  },
  tamper: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Cobalt_ray-tracing%2C_high-end_coffee_tamper.jpg/960px-Cobalt_ray-tracing%2C_high-end_coffee_tamper.jpg",
    },
    emoji: "🪵",
    tint: "dark" as const,
    description: "義式用來把粉餅壓平壓實，讓水流更平均通過咖啡粉。",
    category: "tool" as const,
    alternatives: ["沒有 tamper 時，至少用平底工具讓粉面保持平整"],
  },
  pitcher: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Milk_pitcher_MET_116845.jpg/960px-Milk_pitcher_MET_116845.jpg",
    },
    emoji: "🥛",
    description: "常用來打奶泡、混合液體或做分層，也能當分享壺使用。",
    category: "tool" as const,
    alternatives: ["耐熱量杯或小鋼杯也能先代用"],
  },
  thermometer: {
    source: require("../../assets/equipment/thermometer.jpg"),
    emoji: "🌡️",
    description: "確認水溫或奶溫，避免太高或太低影響風味與口感。",
    category: "tool" as const,
    alternatives: ["沒有溫度計時，可先用沸騰後靜置 30-60 秒的方式估算"],
  },
  mokaPot: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Moka_Express_Bialetti.png/960px-Moka_Express_Bialetti.png",
    },
    emoji: "🔥",
    description: "利用蒸汽壓力把熱水推過咖啡粉，做出濃厚又有甜感的咖啡。",
    category: "tool" as const,
    alternatives: ["沒有摩卡壺時，可改用義式機或濃縮液做相近基底"],
  },
  siphon: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/CONA_Coffee_Maker%2C_model_D-Genius%2C_factory_photo_release_2019.png/960px-CONA_Coffee_Maker%2C_model_D-Genius%2C_factory_photo_release_2019.png",
    },
    emoji: "🧪",
    description: "透過真空與火力控制萃取，適合做出香氣乾淨、層次鮮明的杯子。",
    category: "tool" as const,
    alternatives: ["手沖也能做乾淨路線，但口感和儀式感會不同"],
  },
  phin: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Pina%C5%ADo.jpg",
    },
    emoji: "🇻🇳",
    description: "越南滴濾壺會慢慢滴出濃郁咖啡，常和煉乳或冰塊搭配。",
    category: "tool" as const,
    alternatives: ["沒有 Phin 時，可用小濾杯慢速濃縮萃取近似風格"],
  },
  shaker: {
    source: require("../../assets/equipment/shaker.jpg"),
    emoji: "🍸",
    description: "讓咖啡、冰塊或糖漿快速融合，也常用來做冰搖口感。",
    category: "tool" as const,
    alternatives: ["有蓋玻璃罐也能先替代使用"],
  },
  blender: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Vitamix_Blender.jpg/960px-Vitamix_Blender.jpg",
    },
    emoji: "🥤",
    description: "高速混合液體與材料，適合做冰沙、奶油咖啡或特調飲品。",
    category: "tool" as const,
    alternatives: ["小型攪拌機或手持攪拌棒也能完成大多數特調"],
  },
  glass: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Milk_pitcher_MET_116845.jpg/960px-Milk_pitcher_MET_116845.jpg",
    },
    emoji: "🥛",
    description: "用來盛裝、分享或分層飲品，透明容器也方便觀察層次。",
    category: "tool" as const,
    alternatives: ["任何乾淨耐熱的杯子都可以先代替"],
  },
  stirrer: {
    source: {
      uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Shaker_-_2.jpg/960px-Shaker_-_2.jpg",
    },
    emoji: "🥄",
    description: "用來攪拌粉床或混合飲品，讓萃取與配方更均勻。",
    category: "tool" as const,
    alternatives: ["一般湯匙、木棒或耐熱攪拌匙都能替代"],
  },
  heatSource: {
    source: require("../../assets/equipment/kettle.jpg"),
    emoji: "🔥",
    description: "提供穩定熱源，讓摩卡壺、虹吸壺或特殊器具能順利運作。",
    category: "tool" as const,
    alternatives: ["只要火力穩定，瓦斯爐、電磁爐或酒精燈都可依器具選用"],
  },
  storageJar: {
    source: require("../../assets/equipment/refrigerator.jpg"),
    emoji: "🫙",
    description: "用來密封保存冷萃、材料或預先準備好的咖啡液。",
    category: "tool" as const,
    alternatives: ["有蓋玻璃瓶或保鮮盒都能先暫代"],
  },
  ingredient: {
    emoji: "🧂",
    description: "這是配方中會用到的材料，不是主要器具，但先準備好會更順手。",
    category: "ingredient" as const,
    alternatives: ["可依口味微調份量，不一定需要完全一樣的品牌"],
  },
  timer: {
    source: require("../../assets/equipment/scale.jpg"),
    emoji: "⏱",
    description: "掌握浸泡或萃取時間，讓每次重做更接近理想風味。",
    category: "tool" as const,
    alternatives: ["手機計時器就很好用，不一定需要獨立器具"],
  },
  glove: {
    emoji: "🧤",
    description: "高溫器具操作時保護雙手，避免燙傷或失手滑落。",
    category: "tool" as const,
    alternatives: ["厚布、隔熱墊或乾布也能先保護手部"],
  },
  generic: {
    emoji: "🧰",
    description: "這項工具是這個做法的重要輔助，目的是讓流程更穩定、更好重現。",
    category: "tool" as const,
    alternatives: ["沒有完全相同器具時，可先找功能相近的替代品"],
  },
} satisfies Record<string, EquipmentInfo>;

const rules: EquipmentRule[] = [
  { keywords: ["aeropress"], info: infos.aeropress },
  { keywords: ["法壓壺"], info: infos.frenchPress },
  { keywords: ["摩卡壺"], info: infos.mokaPot },
  { keywords: ["義式咖啡機", "濃縮咖啡機"], info: infos.espressoMachine },
  { keywords: ["磨豆機", "研磨機"], info: infos.grinder },
  { keywords: ["填壓器"], info: infos.tamper },
  { keywords: ["拉花鋼杯"], info: infos.pitcher },
  { keywords: ["溫度計"], info: infos.thermometer },
  { keywords: ["虹吸壺", "上下球"], info: infos.siphon },
  { keywords: ["phin", "滴濾壺"], info: infos.phin },
  { keywords: ["雪克杯"], info: infos.shaker },
  { keywords: ["調理機"], info: infos.blender },
  { keywords: ["toddy", "冷萃壺", "冰滴咖啡壺", "冰箱", "現成冷萃原液"], info: infos.coldbrew },
  { keywords: ["v60", "kalita", "chemex", "april", "bee house", "switch", "clever", "聰明濾杯", "濾杯", "dripper"], info: infos.dripper },
  { keywords: ["濾紙", "濾網", "濾袋", "濾布", "法蘭絨", "sibarist", "波浪濾紙", "梯形濾紙", "chemex 專用濾紙", "絲襪濾網"], info: infos.filter },
  { keywords: ["細嘴壺", "細口手沖壺", "手沖壺", "熱水壺", "沖茶壺", "壺"], info: infos.kettle },
  { keywords: ["電子秤"], info: infos.scale },
  { keywords: ["玻璃杯", "玻璃分享壺", "分享壺", "小玻璃", "馬丁尼杯", "杯"], info: infos.glass },
  { keywords: ["攪拌棒", "湯匙", "打蛋器"], info: infos.stirrer },
  { keywords: ["酒精燈", "鹵素燈", "小爐", "沙床", "瓦斯爐", "電磁爐", "熱水"], info: infos.heatSource },
  { keywords: ["密封罐"], info: infos.storageJar },
  { keywords: ["計時器"], info: infos.timer },
  { keywords: ["隔熱手套"], info: infos.glove },
  { keywords: ["冰塊", "煉乳", "黑糖漿", "香草冰淇淋", "草飼無鹽奶油", "mct油", "南瓜泥", "肉桂粉", "蛋黃"], info: infos.ingredient },
  { keywords: ["melodrip", "分水器"], info: infos.dripper },
  { keywords: ["cezve"], info: infos.mokaPot },
];

export function getEquipmentInfo(name: string): EquipmentInfo {
  const normalized = name.trim().toLowerCase();
  for (const rule of rules) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword.toLowerCase()))) {
      return rule.info;
    }
  }
  return infos.generic;
}
