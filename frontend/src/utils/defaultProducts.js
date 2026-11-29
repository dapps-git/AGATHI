// Static snapshot of live catalog products for instant initial render
const DEFAULT_PRODUCTS = [
  {
    "_id": "6b01a5d43142a959ce18291e",
    "name": "Agadi Choornam Weight Gain Powder",
    "description": "Pure 100% Ayurvedic herbal blend for natural weight gain, appetite stimulation, and gut health.",
    "price": 1250,
    "images": [
      "/images/products/6b01a5d43142a959ce18291e-0.webp",
      "/images/products/6b01a5d43142a959ce18291e-1.webp"
    ],
    "benefits": [
      "Naturally Stimulates Appetite & Digestion",
      "Promotes Healthy Weight & Muscle Gain",
      "100% Herbal & Chemical Free Formula",
      "Improves Intestinal Nutrient Absorption"
    ],
    "createdAt": "2026-11-21T14:08:20.569Z",
    "updatedAt": "2026-11-22T13:52:35.021Z"
  },
  {
    "_id": "6b0184c179d53d709d8022d0",
    "name": "Agadi Scalp Care Oil 100 ml",
    "description": "Agadi Scalp Care Oil is a herbal hair-care oil formulated for scalp nourishment. It can be incorporated into your regular hair-care routine to moisturise the scalp and help maintain healthy-looking hair.",
    "price": 549,
    "images": [
      "/images/products/6b0184c179d53d709d8022d0-0.webp",
      "/images/products/6b0184c179d53d709d8022d0-1.webp"
    ],
    "benefits": [
      "Helps nourish the scalp",
      "Supports scalp moisturisation",
      "Suitable for regular hair-care routines",
      "Helps keep hair feeling soft"
    ],
    "createdAt": "2026-11-21T11:47:13.499Z",
    "updatedAt": "2026-11-27T05:58:14.316Z"
  },
  {
    "_id": "6b01845179d53d709d802282",
    "name": "Agadi Hair Care Oil 100 ml",
    "description": "Agadi Hair Care Oil is designed to support your regular hair-care routine. Its oil-based formulation helps nourish the hair and moisturise the scalp while helping hair feel soft, smooth and manageable",
    "price": 499,
    "images": [
      "/images/products/6b01845179d53d709d802282-0.webp",
      "/images/products/6b01845179d53d709d802282-1.webp"
    ],
    "benefits": [
      "Helps nourish hair roots",
      "Supports hair moisturisation",
      "Helps maintain soft and smooth hair",
      "Adds a natural-looking shine"
    ],
    "createdAt": "2026-11-21T11:45:21.198Z",
    "updatedAt": "2026-11-21T14:09:41.182Z"
  },
  {
    "_id": "6b002be84f779d0adfc2af5e",
    "name": "Agadi Hair Care Oil 200 ml",
    "description": "Agadi Hair Care Oil is designed to support your regular hair-care routine. Its oil-based formulation helps nourish the hair and moisturise the scalp while helping hair feel soft, smooth and manageable",
    "price": 899,
    "images": [
      "/images/products/6b002be84f779d0adfc2af5e-0.webp",
      "/images/products/6b002be84f779d0adfc2af5e-1.webp"
    ],
    "benefits": [
      "Helps nourish hair roots",
      "Supports hair moisturisation",
      "Helps maintain soft and smooth hair",
      "Adds a natural-looking shine"
    ],
    "createdAt": "2026-11-20T11:15:52.050Z",
    "updatedAt": "2026-11-21T14:10:05.651Z"
  },
  {
    "_id": "6b002b9e4f779d0adfc2af2c",
    "name": "Agadi Scalp Care Oil 200 ml",
    "description": "Agadi Scalp Care Oil is a herbal hair-care oil formulated for scalp nourishment. It can be incorporated into your regular hair-care routine to moisturise the scalp and help maintain healthy-looking hair.",
    "price": 999,
    "images": [
      "/images/products/6b002b9e4f779d0adfc2af2c-0.webp",
      "/images/products/6b002b9e4f779d0adfc2af2c-1.webp"
    ],
    "benefits": [
      "Helps nourish the scalp",
      "Supports scalp moisturisation",
      "Suitable for regular hair-care routines",
      "Helps keep hair feeling soft"
    ],
    "createdAt": "2026-11-20T11:14:38.786Z",
    "updatedAt": "2026-11-21T14:10:21.930Z"
  },
  {
    "_id": "6b002b414f779d0adfc2af13",
    "name": "Agadi Body Massage Oil",
    "description": "Agadi Body Massage Oil is designed for body massage and everyday self-care. Its oil-based formulation provides a smooth massage experience while helping moisturise and nourish the skin.",
    "price": 499,
    "images": [
      "/images/products/6b002b414f779d0adfc2af13-0.webp",
      "/images/products/6b002b414f779d0adfc2af13-1.webp"
    ],
    "benefits": [
      "Suitable for body massage",
      "Helps moisturise the skin",
      "Supports a relaxing massage routine",
      "Leaves the skin feeling soft"
    ],
    "createdAt": "2026-11-20T11:13:05.683Z",
    "updatedAt": "2026-11-21T14:11:21.317Z"
  },
  {
    "_id": "6b002ae94f779d0adfc2aee1",
    "name": "Agadi Face Pack Powder",
    "description": "Agadi Face Pack Powder is a herbal face-care product designed to complement your skincare routine. Its powder formulation can be used as a face pack to help cleanse and refresh the skin while leaving it feeling smooth and nourished.",
    "price": 399,
    "images": [
      "/images/products/6b002ae94f779d0adfc2aee1-0.webp",
      "/images/products/6b002ae94f779d0adfc2aee1-1.webp"
    ],
    "benefits": [
      "Helps cleanse the skin",
      "Refreshes the skin",
      "Supports a smooth skin feel",
      "Suitable for a herbal skincare routine"
    ],
    "createdAt": "2026-11-20T11:11:37.069Z",
    "updatedAt": "2026-11-21T14:12:33.936Z"
  },
  {
    "_id": "6b002a984f779d0adfc2aec8",
    "name": "Agadi Face Glow Oil",
    "description": "Agadi Face Glow Oil is a herbal skincare oil designed to nourish and moisturise the skin. Its oil-based formula helps keep the skin feeling soft, hydrated and smooth, making it a simple addition to your daily skincare routine.",
    "price": 599,
    "images": [
      "/images/products/6b002a984f779d0adfc2aec8-0.webp",
      "/images/products/6b002a984f779d0adfc2aec8-1.webp"
    ],
    "benefits": [
      "Helps nourish and moisturise skin",
      "Supports soft and smooth skin",
      "Helps maintain skin hydration"
    ],
    "createdAt": "2026-11-20T11:10:16.021Z",
    "updatedAt": "2026-11-21T14:14:50.778Z"
  },
  {
    "_id": "6b002a124f779d0adfc2aeaf",
    "name": "Agadi Ubtan Body Pack 50g",
    "description": "Agadi Ubtan Body Pack is a herbal body-care powder designed for your skincare routine. Its traditional-inspired formulation helps cleanse, refresh and nourish the skin, leaving it feeling soft and smooth.",
    "price": 349,
    "images": [
      "/images/products/6b002a124f779d0adfc2aeaf-0.webp",
      "/images/products/6b002a124f779d0adfc2aeaf-1.webp"
    ],
    "benefits": [
      "Helps cleanse and refresh the skin",
      "Supports soft and smooth skin",
      "Nourishes the skin",
      "Suitable for a herbal body-care routine"
    ],
    "createdAt": "2026-11-20T11:08:02.310Z",
    "updatedAt": "2026-11-21T14:20:25.503Z"
  },
  {
    "_id": "6b0028cb4f779d0adfc2ae4c",
    "name": "Agadi Hair Pack Powder 50g",
    "description": "A natural herbal hair care blend designed to nourish the scalp and support healthy hair care routines. Agadi Hair Pack Powder combines herbal ingredients to help strengthen hair, nourish the scalp and maintain healthier-looking hair.",
    "price": 349,
    "images": [
      "/images/products/6b0028cb4f779d0adfc2ae4c-0.webp",
      "/images/products/6b0028cb4f779d0adfc2ae4c-1.webp"
    ],
    "benefits": [
      "Herbal Hair Care Formula",
      "Helps Nourish the Scalp",
      "Supports Hair Strength",
      "Helps Manage Hair Fall"
    ],
    "createdAt": "2026-11-20T11:02:35.545Z",
    "updatedAt": "2026-11-21T14:17:13.557Z"
  }
];

export default DEFAULT_PRODUCTS;
