/**
 * Dhaba Menu — Editable Menu Data
 *
 * Owner guide:
 * - To set a price for "Mayonnaise" or "Soft Drink (2 L)", replace `price: null`
 *   with a number (for example, `price: 30` or `price: 95`).
 * - Single-price items use `price: <number | null>`.
 * - Multi-variant items use `variants: [{ label: "...", price: <number | null> }, ...]`.
 */

window.DHABA_CONFIG = {
  title: "Dhaba Menu",
  whatsappNumber: "919500406385"
};

window.DHABA_MENU = [
  {
    id: "indian-breads",
    name: "Indian Breads",
    items: [
      { id: "phulka-roti", name: "Phulka Roti", price: 10 },
      { id: "butter-phulka", name: "Butter Phulka", price: 15 },
      { id: "tandoori-roti", name: "Tandoori Roti", price: 25 },
      { id: "kadak-roti", name: "Kadak Roti", price: 25 },
      { id: "plain-naan", name: "Plain Naan", price: 40 },
      { id: "butter-naan", name: "Butter Naan", price: 50 },
      { id: "garlic-naan", name: "Garlic Naan", price: 70 },
      { id: "paneer-kulcha", name: "Paneer Kulcha", price: 90 },
      { id: "chicken-kulcha", name: "Chicken Kulcha", price: 100 }
    ]
  },
  {
    id: "veg-starters",
    name: "Veg Starters",
    items: [
      { id: "gobi-65", name: "Gobi 65", price: 150 },
      { id: "paneer-65", name: "Paneer 65", price: 160 },
      { id: "mushroom-65", name: "Mushroom 65", price: 150 },
      {
        id: "chilli-gobi",
        name: "Chilli Gobi",
        variants: [
          { label: "Dry", price: 160 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      {
        id: "chilli-paneer",
        name: "Chilli Paneer",
        variants: [
          { label: "Dry", price: 160 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      {
        id: "chilli-mushroom",
        name: "Chilli Mushroom",
        variants: [
          { label: "Dry", price: 160 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      { id: "gobi-pepper-fry", name: "Gobi Pepper Fry", price: 160 },
      { id: "paneer-pepper-fry", name: "Paneer Pepper Fry", price: 180 },
      { id: "mushroom-pepper-fry", name: "Mushroom Pepper Fry", price: 160 },
      {
        id: "paneer-manchurian",
        name: "Paneer Manchurian",
        variants: [
          { label: "Dry", price: 160 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      {
        id: "mushroom-manchurian",
        name: "Mushroom Manchurian",
        variants: [
          { label: "Dry", price: 150 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      {
        id: "gobi-manchurian",
        name: "Gobi Manchurian",
        variants: [
          { label: "Dry", price: 150 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      { id: "kaju-roast", name: "Kaju Roast", price: 200 },
      { id: "chenna-roast", name: "Chenna Roast", price: 100 },
      { id: "garlic-roast", name: "Garlic Roast", price: 80 }
    ]
  },
  {
    id: "non-veg-starters",
    name: "Non-Veg Starters",
    items: [
      { id: "chicken-65-6-pcs", name: "Chicken 65 (6 pcs)", price: 160 },
      { id: "prawn-65", name: "Prawn 65", price: 200 },
      { id: "kaadai-65", name: "Kaadai 65", price: 130 },
      { id: "hyderabadi-chicken-65", name: "Hyderabadi Chicken 65", price: 190 },
      { id: "chicken-wings-8-pcs", name: "Chicken Wings (8 pcs)", price: 180 },
      { id: "chicken-lollipop-6-pcs", name: "Chicken Lollipop (6 pcs)", price: 200 },
      { id: "drum-stick-off", name: "Drum Stick (Off)", price: 150 },
      { id: "drum-stick-full", name: "Drum Stick (Full)", price: 300 },
      { id: "saucy-chicken-lollipop", name: "Saucy Chicken Lollipop", price: 240 },
      { id: "saucy-wings", name: "Saucy Wings", price: 220 },
      { id: "honey-lollipop", name: "Honey Lollipop", price: 240 },
      { id: "honey-wings", name: "Honey Wings", price: 240 },
      { id: "honey-chicken", name: "Honey Chicken", price: 200 },
      { id: "chilli-chicken", name: "Chilli Chicken", price: 160 },
      { id: "dragon-chicken", name: "Dragon Chicken", price: 220 },
      { id: "pepper-chicken-roast", name: "Pepper Chicken Roast", price: 200 },
      { id: "chicken-roast-bone-in", name: "Chicken Roast (Bone-In)", price: 180 },
      { id: "chicken-roast-boneless", name: "Chicken Roast (Boneless)", price: 200 },
      {
        id: "chicken-manchurian",
        name: "Chicken Manchurian",
        variants: [
          { label: "Dry", price: 160 },
          { label: "Semi-Gravy", price: 180 }
        ]
      },
      { id: "chicken-pepper-fry", name: "Chicken Pepper Fry", price: 180 },
      { id: "kaadai-pepper-fry", name: "Kaadai Pepper Fry", price: 180 },
      { id: "prawn-pepper-fry", name: "Prawn Pepper Fry", price: 240 },
      { id: "chilli-prawn", name: "Chilli Prawn", price: 240 },
      { id: "garlic-chicken-fry", name: "Garlic Chicken Fry", price: 220 }
    ]
  },
  {
    id: "plain-rice",
    name: "Plain Rice",
    items: [
      { id: "ghee-rice", name: "Ghee Rice", price: 110 },
      { id: "jeera-rice", name: "Jeera Rice", price: 110 }
    ]
  },
  {
    id: "veg-noodles",
    name: "Veg Noodles",
    items: [
      {
        id: "veg-noodles",
        name: "Veg Noodles",
        variants: [
          { label: "Regular", price: 110 },
          { label: "Schezwan", price: 120 }
        ]
      },
      {
        id: "mushroom-noodles",
        name: "Mushroom Noodles",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "paneer-noodles",
        name: "Paneer Noodles",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "gobi-noodles",
        name: "Gobi Noodles",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "mixed-veg-noodles",
        name: "Mixed Veg Noodles",
        variants: [
          { label: "Regular", price: 140 },
          { label: "Schezwan", price: 150 }
        ]
      }
    ]
  },
  {
    id: "non-veg-noodles",
    name: "Non-Veg Noodles",
    items: [
      {
        id: "egg-noodles",
        name: "Egg Noodles",
        variants: [
          { label: "Regular", price: 120 },
          { label: "Schezwan", price: 130 }
        ]
      },
      {
        id: "chicken-noodles",
        name: "Chicken Noodles",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 140 }
        ]
      },
      {
        id: "prawn-noodles",
        name: "Prawn Noodles",
        variants: [
          { label: "Regular", price: 160 },
          { label: "Schezwan", price: 180 }
        ]
      },
      { id: "chicken-dhaba-noodles", name: "Chicken Dhaba Noodles", price: 160 },
      { id: "prawn-dhaba-noodles", name: "Prawn Dhaba Noodles", price: 180 }
    ]
  },
  {
    id: "veg-rice",
    name: "Veg Rice",
    items: [
      {
        id: "veg-rice",
        name: "Veg Rice",
        variants: [
          { label: "Regular", price: 110 },
          { label: "Schezwan", price: 120 }
        ]
      },
      {
        id: "mushroom-rice",
        name: "Mushroom Rice",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "paneer-rice",
        name: "Paneer Rice",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "gobi-rice",
        name: "Gobi Rice",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "mixed-veg-rice",
        name: "Mixed Veg Rice",
        variants: [
          { label: "Regular", price: 140 },
          { label: "Schezwan", price: 160 }
        ]
      },
      { id: "kaju-rice", name: "Kaju Rice", price: 180 }
    ]
  },
  {
    id: "non-veg-rice",
    name: "Non-Veg Rice",
    items: [
      {
        id: "egg-rice",
        name: "Egg Rice",
        variants: [
          { label: "Regular", price: 120 },
          { label: "Schezwan", price: 140 }
        ]
      },
      {
        id: "chicken-rice",
        name: "Chicken Rice",
        variants: [
          { label: "Regular", price: 130 },
          { label: "Schezwan", price: 150 }
        ]
      },
      {
        id: "prawn-rice",
        name: "Prawn Rice",
        variants: [
          { label: "Regular", price: 170 },
          { label: "Schezwan", price: 180 }
        ]
      },
      { id: "chicken-dhaba-rice", name: "Chicken Dhaba Rice", price: 160 },
      { id: "prawn-dhaba-rice", name: "Prawn Dhaba Rice", price: 180 },
      { id: "restaurant-rice", name: "Restaurant Rice", price: 140 },
      { id: "kaadai-rice", name: "Kaadai Rice", price: 160 },
      { id: "mixed-non-veg-rice", name: "Mixed Non-Veg Rice", price: 190 }
    ]
  },
  {
    id: "veg-gravies",
    name: "Veg Gravies",
    items: [
      { id: "dal-fry", name: "Dal Fry", price: 120 },
      { id: "dal-tadka", name: "Dal Tadka", price: 140 },
      { id: "chenna-masala", name: "Chenna Masala", price: 120 },
      { id: "tomato-masala", name: "Tomato Masala", price: 130 },
      { id: "paneer-masala", name: "Paneer Masala", price: 170 },
      { id: "paneer-butter-masala", name: "Paneer Butter Masala", price: 190 },
      { id: "kadai-paneer", name: "Kadai Paneer", price: 250 },
      { id: "paneer-chettinad-masala", name: "Paneer Chettinad Masala", price: 230 },
      { id: "paneer-pepper-masala", name: "Paneer Pepper Masala", price: 180 },
      { id: "mushroom-masala", name: "Mushroom Masala", price: 160 },
      { id: "mushroom-chettinad-masala", name: "Mushroom Chettinad Masala", price: 180 },
      { id: "kadai-mushroom", name: "Kadai Mushroom", price: 220 },
      { id: "gobi-masala", name: "Gobi Masala", price: 160 },
      { id: "gobi-pepper-masala", name: "Gobi Pepper Masala", price: 180 },
      { id: "kaju-masala", name: "Kaju Masala", price: 220 },
      { id: "methi-chaman", name: "Methi Chaman", price: 220 },
      { id: "mixed-veg-gravy", name: "Mixed Veg Gravy", price: 210 }
    ]
  },
  {
    id: "non-veg-gravies",
    name: "Non-Veg Gravies",
    items: [
      { id: "egg-tomato-gravy", name: "Egg Tomato Gravy", price: 150 },
      { id: "egg-keema", name: "Egg Keema", price: 120 },
      { id: "egg-masala", name: "Egg Masala", price: 130 },
      { id: "chicken-gravy-bone-in", name: "Chicken Gravy (Bone-In)", price: 190 },
      { id: "chicken-gravy-boneless", name: "Chicken Gravy (Boneless)", price: 220 },
      { id: "punjabi-chicken", name: "Punjabi Chicken", price: 280 },
      { id: "kashmir-chicken", name: "Kashmir Chicken", price: 280 },
      { id: "pepper-chicken-gravy-bone-in", name: "Pepper Chicken Gravy (Bone-In)", price: 220 },
      { id: "butter-chicken-gravy", name: "Butter Chicken Gravy", price: 280 },
      { id: "mughlai-chicken-gravy", name: "Mughlai Chicken Gravy", price: 280 },
      { id: "hyderabadi-chicken-gravy", name: "Hyderabadi Chicken Gravy", price: 280 },
      { id: "kadai-chicken-gravy", name: "Kadai Chicken Gravy", price: 280 },
      { id: "telangana-chicken-gravy", name: "Telangana Chicken Gravy", price: 280 },
      { id: "chettinad-chicken-gravy-bone-in", name: "Chettinad Chicken Gravy (Bone-In)", price: 250 },
      { id: "andhra-chicken-gravy", name: "Andhra Chicken Gravy", price: 280 },
      { id: "garlic-chicken-gravy", name: "Garlic Chicken Gravy", price: 280 },
      { id: "ginger-chicken-gravy", name: "Ginger Chicken Gravy", price: 280 },
      { id: "ramba-chicken-gravy", name: "Ramba Chicken Gravy", price: 280 },
      { id: "chilli-chicken-gravy", name: "Chilli Chicken Gravy", price: 180 },
      { id: "prawn-gravy", name: "Prawn Gravy", price: 200 },
      { id: "prawn-pepper-masala", name: "Prawn Pepper Masala", price: 220 },
      { id: "kadai-prawn-masala", name: "Kadai Prawn Masala", price: 250 },
      { id: "prawn-chettinad-gravy", name: "Prawn Chettinad Gravy", price: 250 },
      { id: "kaadai-masala", name: "Kaadai Masala", price: 180 },
      { id: "kaadai-pepper-masala", name: "Kaadai Pepper Masala", price: 200 },
      { id: "mutton-masala", name: "Mutton Masala", price: 270 },
      { id: "mutton-andhra-masala", name: "Mutton Andhra Masala", price: 280 },
      { id: "mutton-chettinad-masala", name: "Mutton Chettinad Masala", price: 280 }
    ]
  },
  {
    id: "tandoori-items",
    name: "Tandoori Items",
    items: [
      {
        id: "chicken-tandoori",
        name: "Chicken Tandoori",
        variants: [
          { label: "Quarter", price: 120 },
          { label: "Half", price: 240 },
          { label: "Full", price: 460 }
        ]
      },
      {
        id: "hariyali-tandoori",
        name: "Hariyali Tandoori",
        variants: [
          { label: "Quarter", price: 130 },
          { label: "Half", price: 260 },
          { label: "Full", price: 480 }
        ]
      }
    ]
  },
  {
    id: "extras-and-drinks",
    name: "Extras & Drinks",
    items: [
      { id: "mayonnaise", name: "Mayonnaise", price: null },
      { id: "soft-drink-20", name: "Soft Drink (₹20)", messageName: "Drink Option 1", price: 20 },
      { id: "soft-drink-40", name: "Soft Drink (₹40)", messageName: "Drink Option 2", price: 40 },
      { id: "soft-drink-2l", name: "Soft Drink (2 L)", price: null }
    ]
  }
];
