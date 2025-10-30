import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import nodeCron from "node-cron";
import https from "https";

import CurrentData from "./models/CurrentData.js";
import HistoryData from "./models/HistoryData.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const COINGECKO_API =
  "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1";

// ✅ HTTPS agent (ignore SSL issues safely in dev)
const agent = new https.Agent({ rejectUnauthorized: false });

// ✅ Cache setup to prevent rate limit (429)
let cachedCoins = null;
let lastFetchTime = 0;
const CACHE_DURATION = 60 * 1000; // 1 minute

// ✅ Connect MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// ✅ Helper format function
const formatCoins = (data) =>
  data.map((coin) => ({
    coinId: coin.id,
    name: coin.name,
    symbol: coin.symbol,
    price: coin.current_price,
    marketCap: coin.market_cap,
    change24h: coin.price_change_percentage_24h,
    lastUpdated: coin.last_updated,
  }));

// ✅ GET /api/coins — uses cache to avoid rate limit
app.get("/api/coins", async (req, res) => {
  const now = Date.now();

  // serve from cache if within 60 seconds
  if (cachedCoins && now - lastFetchTime < CACHE_DURATION) {
    return res.json(cachedCoins);
  }

  try {
    const resp = await axios.get(COINGECKO_API, { httpsAgent: agent });
    const coins = formatCoins(resp.data);

    cachedCoins = coins;
    lastFetchTime = now;

    await CurrentData.deleteMany({});
    await CurrentData.insertMany(coins);

    res.json(coins);
  } catch (err) {
    console.error("GET /api/coins error:", err.message);
    res.status(500).json({ error: "Failed to fetch coins" });
  }
});

// ✅ POST /api/history — store current snapshot
app.post("/api/history", async (req, res) => {
  try {
    let coins = await CurrentData.find();

    if (!coins || coins.length === 0) {
      const resp = await axios.get(COINGECKO_API, { httpsAgent: agent });
      coins = formatCoins(resp.data);
    } else {
      coins = coins.map((c) => ({
        coinId: c.coinId,
        name: c.name,
        symbol: c.symbol,
        price: c.price,
        marketCap: c.marketCap,
        change24h: c.change24h,
        lastUpdated: c.lastUpdated,
      }));
    }

    await HistoryData.insertMany(coins);
    res.json({ message: "History saved successfully" });
  } catch (err) {
    console.error("POST /api/history error:", err.message);
    res.status(500).json({ error: "Failed to save history" });
  }
});

// ✅ GET /api/history/:coinId — get coin history
app.get("/api/history/:coinId", async (req, res) => {
  try {
    const history = await HistoryData.find({
      coinId: req.params.coinId,
    }).sort({ savedAt: -1 });
    res.json(history);
  } catch (err) {
    console.error("GET /api/history/:coinId error:", err.message);
    res.status(500).json({ error: "Failed to get history" });
  }
});

// ✅ Cron job every hour — store snapshot
nodeCron.schedule(
  "0 * * * *",
  async () => {
    try {
      console.log("⏱ Cron job: fetching CoinGecko and saving history...");
      const resp = await axios.get(COINGECKO_API, { httpsAgent: agent });
      const coins = formatCoins(resp.data);
      await HistoryData.insertMany(coins);
      console.log("✅ Cron: history saved");
    } catch (err) {
      console.error("Cron error:", err.message);
    }
  },
  { timezone: "UTC" }
);

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
