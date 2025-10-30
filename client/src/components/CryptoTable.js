import React from "react";

export default function CryptoTable({ coins, onSelectCoin }) {
  const formatNumber = (num) => {
    if (num >= 1e12) return "$" + (num / 1e12).toFixed(2) + " T";
    if (num >= 1e9) return "$" + (num / 1e9).toFixed(2) + " B";
    if (num >= 1e6) return "$" + (num / 1e6).toFixed(2) + " M";
    return "$" + num.toLocaleString();
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[90%] mx-auto border-collapse text-sm">
        <thead>
          <tr className="bg-blue-600 text-white">
            <th className="p-2">Coin</th>
            <th className="p-2">Symbol</th>
            <th className="p-2">Price</th>
            <th className="p-2">Market Cap</th>
            <th className="p-2">24h %</th>
            <th className="p-2">Last Updated</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin) => (
            <tr
              key={coin.coinId}
              onClick={() => onSelectCoin(coin)}
              className="cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-800 transition"
            >
              <td className="p-2 flex items-center justify-center gap-2">
                {coin.image && (
                  <img
                    src={coin.image}
                    alt={coin.name}
                    className="w-6 h-6 rounded-full"
                  />
                )}
                {coin.name}
              </td>
              <td className="p-2">{coin.symbol.toUpperCase()}</td>
              <td className="p-2">{formatNumber(coin.price)}</td>
              <td className="p-2">{formatNumber(coin.marketCap)}</td>
              <td
                className={`p-2 font-semibold ${
                  coin.change24h >= 0 ? "text-green-500" : "text-red-500"
                }`}
              >
                {coin.change24h?.toFixed(2)}%
              </td>
              <td className="p-2">
                {new Date(coin.lastUpdated).toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
