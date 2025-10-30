import mongoose from "mongoose";

const CurrentSchema = new mongoose.Schema({
  coinId: String,
  name: String,
  symbol: String,
  price: Number,
  marketCap: Number,
  change24h: Number,
  lastUpdated: String,
}, { timestamps: true });

export default mongoose.models.CurrentData || mongoose.model("CurrentData", CurrentSchema);
