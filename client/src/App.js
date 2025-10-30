import React, { useEffect, useState } from "react";
import axios from "axios";
import CryptoTable from "./components/CryptoTable";
import ChartModal from "./components/ChartModal";
import Loader from "./components/Loader";

function App() {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("marketCap");
  const [filter, setFilter] = useState("all");
  const [dark, setDark] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState(null);

  const backend = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";

  const fetchCoins = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${backend}/api/coins`);
      setCoins(data);
    } catch (error) {
      console.error(error);
      alert("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoins();
    const interval = setInterval(fetchCoins, 1800000); // refresh every 30 min
    return () => clearInterval(interval);
  }, []);

  const filtered = coins
    .filter(
      (c) =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.symbol.toLowerCase().includes(search.toLowerCase())
    )
    .filter((c) =>
      filter === "gainers"
        ? c.change24h > 0
        : filter === "losers"
        ? c.change24h < 0
        : true
    );

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case "price":
        return b.price - a.price;
      case "marketCap":
        return b.marketCap - a.marketCap;
      case "change24h":
        return b.change24h - a.change24h;
      default:
        return 0;
    }
  });

  return (
    <div
      className={`min-h-screen ${
        dark ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-900"
      } transition-all`}
    >
      <header className="flex justify-between items-center px-6 py-4 border-b border-gray-300 dark:border-gray-700">
        <h1 className="text-2xl font-bold">💰 Crypto Dashboard</h1>
        <button
          onClick={() => setDark(!dark)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          {dark ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </header>

      <div className="flex flex-wrap justify-center gap-3 my-4">
        {/* 🔍 Search Input */}
        <input
          type="text"
          placeholder="Search coin..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`border px-3 py-2 rounded-md w-48 focus:outline-none focus:ring-2 focus:ring-blue-500
            ${
              dark
                ? "bg-gray-800 text-gray-100 border-gray-600 placeholder-gray-400"
                : "bg-gray-100 text-gray-900 border-gray-300 placeholder-gray-500"
            }`}
        />

        {/* 🔽 Sort Dropdown */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className={`border px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500
            ${
              dark
                ? "bg-gray-800 text-gray-100 border-gray-600"
                : "bg-gray-100 text-gray-900 border-gray-300"
            }`}
        >
          <option value="marketCap">Sort by Market Cap</option>
          <option value="price">Sort by Price</option>
          <option value="change24h">Sort by 24h %</option>
        </select>

        {/* 🔽 Filter Dropdown */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={`border px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500
            ${
              dark
                ? "bg-gray-800 text-gray-100 border-gray-600"
                : "bg-gray-100 text-gray-900 border-gray-300"
            }`}
        >
          <option value="all">All</option>
          <option value="gainers">Top Gainers</option>
          <option value="losers">Top Losers</option>
        </select>

        {/* 🔁 Refresh Button */}
        <button
          onClick={fetchCoins}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-md"
        >
          {loading ? "Refreshing..." : "🔄 Refresh"}
        </button>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <CryptoTable coins={sorted} onSelectCoin={(coin) => setSelectedCoin(coin)} />
      )}

      {selectedCoin && (
        <ChartModal coin={selectedCoin} onClose={() => setSelectedCoin(null)} />
      )}
    </div>
  );
}

export default App;
