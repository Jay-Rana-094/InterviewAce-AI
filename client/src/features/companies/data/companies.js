// Company question catalog (45 companies, 2,824 questions).
// Mirrored server-side in server/src/data/companyCatalog.js for
// the Company Packs endpoint — keep the two in sync.
const companies = [
  {
    "id": 1,
    "name": "Google",
    "slug": "google",
    "questions": 215,
    "easy": 45,
    "medium": 120,
    "hard": 50,
    "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Google_Favicon_2025.svg/250px-Google_Favicon_2025.svg.png"
  },
  {
    "id": 2,
    "name": "Amazon",
    "slug": "amazon",
    "questions": 198,
    "easy": 50,
    "medium": 110,
    "hard": 38,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9T6w4q_qgyL9eWZWDiJpTX1oTEbHSSqHFug8S1Q8H_A&s=10"
  },
  {
    "id": 3,
    "name": "Microsoft",
    "slug": "microsoft",
    "questions": 185,
    "easy": 48,
    "medium": 102,
    "hard": 35,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5CmUEh8QMtWhIPQ1MLZUzoZNNUF-aV-8ZSeSxZ06ypQ&s=10"
  },
  {
    "id": 4,
    "name": "Meta",
    "slug": "meta",
    "questions": 160,
    "easy": 32,
    "medium": 91,
    "hard": 37,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTclx5PHTOnz4egMGi_uzVpJukQ9k195APmzYahlvzl8g&s=10"
  },
  {
    "id": 5,
    "name": "Adobe",
    "slug": "adobe",
    "questions": 94,
    "easy": 18,
    "medium": 52,
    "hard": 24,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTVhxIOBdwbEGXJ4d1Vp-TNJu_0_s7ur-TqW553Idjlxw&s=10"
  },
  {
    "id": 6,
    "name": "Uber",
    "slug": "uber",
    "questions": 88,
    "easy": 17,
    "medium": 48,
    "hard": 23,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJU9e92pgE0sIsP-SROeMdHYGPwpeiiJIFCRVKcmPfaw&s=10"
  },
  {
    "id": 7,
    "name": "Oracle",
    "slug": "oracle",
    "questions": 73,
    "easy": 24,
    "medium": 34,
    "hard": 15,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT56m1402i8R91l2dvvuKylYGUoA7ykvL5pCBoQM3McQw&s=10"
  },
  {
    "id": 8,
    "name": "Goldman Sachs",
    "slug": "goldman",
    "questions": 69,
    "easy": 19,
    "medium": 36,
    "hard": 14,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQBn6ujuUD-VdkaXtXVR1g9WGXk6QUBEdB4yt17lx2ynQ&s=10"
  },
  {
    "id": 9,
    "name": "Apple",
    "slug": "apple",
    "questions": 65,
    "easy": 13,
    "medium": 38,
    "hard": 14,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-JRmMaGWuzwX7IuiE6BoVT9V4JvUuYa9gaMyc5pKpuA&s=10"
  },
  // {
  //   "id": 10,
  //   "name": "Netflix",
  //   "slug": "netflix",
  //   "questions": 66,
  //   "easy": 14,
  //   "medium": 38,
  //   "hard": 14,
  //   "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSsfnT1H30j9TNkrEPoMtWbirwvTIzQ3JLYF2pau1rsUw&s=10"
  // },
  {
    "id": 11,
    "name": "NVIDIA",
    "slug": "nvidia",
    "questions": 63,
    "easy": 17,
    "medium": 34,
    "hard": 12,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTpb4JYmyfKH0li6gJepr5avtaw6RVzbrXaMUOoW6bOCQ&s=10"
  },
  {
    "id": 12,
    "name": "Tesla",
    "slug": "tesla",
    "questions": 61,
    "easy": 14,
    "medium": 38,
    "hard": 9,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOx9OuBvWZOEJWO0684Qcw3fhHuN2S4WUSAW8dFNCurQ&s=10"
  },
  {
    "id": 13,
    "name": "Salesforce",
    "slug": "salesforce",
    "questions": 62,
    "easy": 13,
    "medium": 36,
    "hard": 13,
    "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f9/Salesforce.com_logo.svg/960px-Salesforce.com_logo.svg.png"
  },
  {
    "id": 14,
    "name": "LinkedIn",
    "slug": "linkedin",
    "questions": 60,
    "easy": 13,
    "medium": 35,
    "hard": 12,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnEp8RbC5yMEIIfXnIa2Kr--46fkxX_K25F5yXdSHToQ&s"
  },
  {
    "id": 15,
    "name": "Bloomberg",
    "slug": "bloomberg",
    "questions": 58,
    "easy": 14,
    "medium": 33,
    "hard": 11,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6GBY_uzJqqOoRCiSjvmbSrOlnEuXad0Ie01VhYyNdLQ&s=10"
  },
  {
    "id": 16,
    "name": "X(Twitter)",
    "slug": "twitter",
    "questions": 58,
    "easy": 16,
    "medium": 34,
    "hard": 8,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQeLXZ9oz6nyPJJDTfuQUY1dCVydQZ-hzINL_1_814cwQ&s=10"
  },
  {
    "id": 17,
    "name": "PayPal",
    "slug": "paypal",
    "questions": 54,
    "easy": 11,
    "medium": 33,
    "hard": 10,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvKaMczQAg9mWTKysI4HfF26rFI3Uivzmk3h1q4Vjjyw&s=10"
  },
  {
    "id": 18,
    "name": "Airbnb",
    "slug": "airbnb",
    "questions": 54,
    "easy": 11,
    "medium": 30,
    "hard": 13,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmZnapMo62aKgpl4Y5MKW-l-gbhbyd9fCyqJa8Yl5FPQ&s=10"
  },
  {
    "id": 19,
    "name": "Stripe",
    "slug": "stripe",
    "questions": 54,
    "easy": 11,
    "medium": 33,
    "hard": 10,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtn_PCDxxE8fZWgO0UVgQD_H7KgZIoq4B3O6-OtTqFTg&s=10"
  },
  {
    "id": 20,
    "name": "Atlassian",
    "slug": "atlassian",
    "questions": 54,
    "easy": 15,
    "medium": 28,
    "hard": 11,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwEqxvxCQi_SgG6vSBidy5xaVDZxQpgYQilkM9noh7CA&s=10"
  },
  {
    "id": 21,
    "name": "Cisco",
    "slug": "cisco",
    "questions": 50,
    "easy": 10,
    "medium": 31,
    "hard": 9,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSEvYVEFhxpKzH9zjolM90Ccskh1Lw0C52-8lwvUFiCzQ&s=10"
  },
  {
    "id": 22,
    "name": "Intel",
    "slug": "intel",
    "questions": 52,
    "easy": 15,
    "medium": 28,
    "hard": 9,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRQzHfzqWzcIrfli57zMKuE3mnG0wkKjbJSHAa9kH_MQw&s=10"
  },
  {
    "id": 23,
    "name": "AMD",
    "slug": "amd",
    "questions": 50,
    "easy": 11,
    "medium": 29,
    "hard": 10,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPBUJxkHGXyNyUzHp7vSZ7UuWMMShhF_fanyT_rVnQ3Q&s=10"
  },
  {
    "id": 24,
    "name": "Qualcomm",
    "slug": "qualcomm",
    "questions": 46,
    "easy": 10,
    "medium": 29,
    "hard": 7,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrHUYdJDJkOeLleKbjV3BjpwvqW1ByOPUpdKH1_7kDAA&s=10"
  },
  {
    "id": 25,
    "name": "IBM",
    "slug": "ibm",
    "questions": 48,
    "easy": 9,
    "medium": 31,
    "hard": 8,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIFYiI7JULmDlv8iHGYwkS4xFaTOkoeP3S53jLouP41A&s=10"
  },
  {
    "id": 26,
    "name": "Walmart",
    "slug": "walmart",
    "questions": 48,
    "easy": 14,
    "medium": 23,
    "hard": 11,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxmQ-wHK8KnDhEF_MsYL4RKpMQYpQuOja6RUSB-pOtsw&s=10"
  },
  {
    "id": 27,
    "name": "Spotify",
    "slug": "spotify",
    "questions": 44,
    "easy": 9,
    "medium": 28,
    "hard": 7,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6QD3txG2kubZqFvd_-N18A_IBsx6OYiini13_xRjg_w&s=10"
  },
  {
    "id": 28,
    "name": "Snap",
    "slug": "snap",
    "questions": 41,
    "easy": 11,
    "medium": 24,
    "hard": 6,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8uJLQsgODDkdLWc3XYToD87hvm__tNDsDnOHf2DtwiA&s=10"
  },
  {
    "id": 29,
    "name": "Pinterest",
    "slug": "pinterest",
    "questions": 41,
    "easy": 9,
    "medium": 25,
    "hard": 7,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbEc57gsoWYY5jhPJmsxXLCZNkZGDMjWUvaPUjFwZSZA&s=10"
  },
  {
    "id": 30,
    "name": "Lyft",
    "slug": "lyft",
    "questions": 38,
    "easy": 10,
    "medium": 20,
    "hard": 8,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT16_2BqYsdu0bnURiuuDBVbYP5jp7IQCIdkew4ElOK2A&s=10"
  },
  {
    "id": 31,
    "name": "Zoom",
    "slug": "zoom",
    "questions": 39,
    "easy": 9,
    "medium": 24,
    "hard": 6,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTYb_UinCo7NqJX4YJgkmrwQgVOoRZb0vJfZwqngEe9Qg&s=10"
  },
  {
    "id": 32,
    "name": "Intuit",
    "slug": "intuit",
    "questions": 38,
    "easy": 9,
    "medium": 20,
    "hard": 9,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQj4olVl1sTToWNBdlNDPWlWz5EzxJ6Upuy9or-uuL8bw&s=10"
  },
  {
    "id": 33,
    "name": "eBay",
    "slug": "ebay",
    "questions": 35,
    "easy": 9,
    "medium": 20,
    "hard": 6,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXfP2Kby_oRG8P7Ydo6v39k6QR7-_e7k2S1AaqV7Gpjw&s=10"
  },
  {
    "id": 34,
    "name": "JPMorgan Chase",
    "slug": "jpmorganchase",
    "questions": 35,
    "easy": 9,
    "medium": 19,
    "hard": 7,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSz8ngiU-HRhp7g41h6hoQjVQyI6bV9QY4FD1_rVc94DQ&s=10"
  },
  {
    "id": 35,
    "name": "Morgan Stanley",
    "slug": "morganstanley",
    "questions": 36,
    "easy": 10,
    "medium": 18,
    "hard": 8,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNYTXU5akgzQUA8miGYpmr9IULkOB-VcJ64YN0jRI9qQ&s=10"
  },
  {
    "id": 36,
    "name": "ByteDance",
    "slug": "bytedance",
    "questions": 35,
    "easy": 7,
    "medium": 23,
    "hard": 5,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRa00rqZDuF5tv6-61Xs4SzQxD5k9dSypDDkPNLptJUxA&s=10"
  },
  {
    "id": 37,
    "name": "Snowflake",
    "slug": "snowflake",
    "questions": 33,
    "easy": 9,
    "medium": 19,
    "hard": 5,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeRLZl90DkYeEYGBzc15MaObz0myTYi0_eIq_Z2sEmKg&s"
  },
  {
    "id": 38,
    "name": "ServiceNow",
    "slug": "servicenow",
    "questions": 30,
    "easy": 7,
    "medium": 16,
    "hard": 7,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSov2QoRGo7YEIPg_vZh0GVUksxS_IIOBTI_l6FNmikDw&s=10"
  },
  {
    "id": 39,
    "name": "Twilio",
    "slug": "twilio",
    "questions": 27,
    "easy": 6,
    "medium": 17,
    "hard": 4,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQOtHnEFY7Q-CIKp_PmOGAmhf3u18ZHGtyO8w89m64FHA&s=10"
  },
  {
    "id": 40,
    "name": "Roblox",
    "slug": "roblox",
    "questions": 28,
    "easy": 7,
    "medium": 16,
    "hard": 5,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS4gYfa1NsvldT41EjsLdkctiL254SjupLkVPiEeI5c-g&s=10"
  },
  {
    "id": 41,
    "name": "Netflix",
    "slug": "netflix",
    "questions": 66,
    "easy": 14,
    "medium": 38,
    "hard": 14,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYaHC_9YxqnPCCaadcefalsMg2EOkjYOedtUHk1DvhWQ&s=10"
  },
  {
    "id": 42,
    "name": "Tencent",
    "slug": "tencent",
    "questions": 45,
    "easy": 10,
    "medium": 25,
    "hard": 10,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpYWUMOkgYSRnXGgj58101MPpo0zQLn6xdnPtnp4gwTw&s=10"
  },
    {
    "id": 43,
    "name": "Anthropic",
    "slug": "anthropic",
    "questions": 42,
    "easy": 8,
    "medium": 22,
    "hard": 12,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmbuF5wsY3ss2dIDCNCxjtgpROw-iAKPIxGIAKr563TA&s=10"
  },
  {
    "id": 44,
    "name": "OpenAI",
    "slug": "openai",
    "questions": 55,
    "easy": 10,
    "medium": 30,
    "hard": 15,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFhgbMXZFIV45W8pOK_Ij0dAhF4uyCmKlNLdbExmWNww&s=10"
  },
  {
    "id": 45,
    "name": "SpaceX",
    "slug": "spacex",
    "questions": 36,
    "easy": 9,
    "medium": 20,
    "hard": 7,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbJAlGfGiWhEKBJAcHSI1nRJelXZl-JyzItB03Sd-hYQ&s=10"
  },
  {
    "id": 46,
    "name": "Facebook",
    "slug": "facebook",
    "questions": 61,
    "easy": 14,
    "medium": 38,
    "hard": 9,
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRi4vO2Y-AGLtKgHyDDkLZFFm20amIgrEs2sCVu4K7x3g&s=10"
  }


];

export default companies;
