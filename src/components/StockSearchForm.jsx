import React, { useState } from "react";

const StockSearchForm = ({ onSubmit }) => {
  const [stockName, setStockName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if(stockName.trim()) {
          onSubmit?.(stockName)
        }
    } catch (error) {
        alert(error)
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded shadow-md w-80"
    >
      <h2 className="text-xl font-bold mb-4 text-center">Enter Stock Name</h2>
      <input
        type="text"
        value={stockName}
        onChange={(e) => setStockName(e.target.value)}
        placeholder="Stock Ticker/Name"
        className="w-full px-3 py-2 border rounded mb-4"
      />
      <button
        type="submit"
        className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded"
      >
        Submit
      </button>
    </form>
  );
};

export default StockSearchForm;
