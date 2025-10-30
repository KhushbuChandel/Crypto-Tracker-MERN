import mongoose from "mongoose";

const HistorySchema = new mongoose.Schema({
  coinId: String,
  name: String,
  symbol: String,
  price: Number,
  marketCap: Number,
  change24h: Number,
  lastUpdated: String,
  savedAt: { type: Date, default: Date.now }
});

export default mongoose.models.HistoryData || mongoose.model("HistoryData", HistorySchema);
