import {useState, useRef} from "react"
import StockSearchForm from "./components/StockSearchForm"
import axios from "axios"

import './App.css';
import Section from "./components/ReportSection";


function App() {
  const [stockData, setStockData] = useState(null);
  const [stockName, setStockName] = useState("");
  const [currentPrice, setCurrentPrice] = useState(null);
  const [baseMetrics, setbaseMetrics] = useState({})
  const socketRef = useRef(null);

  const fetchStockData = async (name) => {
    try {
      const stockNameResponse = await axios.post("http://localhost:8000/main/api/stocksearch/", {
        stock: name
      });
      setStockData(stockNameResponse.data);

      const stockbaseMetricResponse = await axios.post("http://localhost:8000/main/api/stockbasicmetrics/", {
        stock: name
      });
      setbaseMetrics(stockbaseMetricResponse.data);
    }
    catch(error) {
      alert(error);
    }
  }

  const [stockPerChange, setPerChange] = useState(0);
  const [stockPE, setPE] = useState(0);
  const [stockSign, setSign] = useState('');
  const [stockDelta, setDelta] = useState(0);

  const handleStockSubmit = (name) => {
    setStockName(name);
    fetchStockData(name);

    if(socketRef.current){
      socketRef.current.close()
    }
    const ws = new WebSocket(`ws://localhost:8000/ws/stock/${name}/`)
    ws.onopen = () => {
      const interval = setInterval(() => {
        if(currentPrice === null && ws.readyState === WebSocket.OPEN){
          ws.send(JSON.stringify({action: 'get_price'}));
        } else {
          clearInterval(interval);
        }
      }, 5000)
    };

    ws.onmessage = (event) => {
      try{
        const data = JSON.parse(event.data);
        if(data.price){
          setCurrentPrice(data.price);
          setPerChange(data.pchange);
          setSign(data.sign);
          setDelta(data.delta);
          setPE(data.PE);
        }
      } catch (err) {
        console.error("Error in websocket", err);
      }
    };
    ws.onerror = () => console.log("Websocket failure");
    //ws.onclose = () => console.log("Websocket Closed");

    socketRef.current = ws;
  };

  const StockStat = ({ label, value, format }) => (
    <p className="text-lg">
      {label}:{" "}
      {value !== null ? (
        <span className="text-green-600 font-bold">{format(value)}</span>
      ) : (
        <span className="text-gray-500">Loading...</span>
      )}
    </p>
  );

  const handleGraphTypeChange = (type) => {
    fetchStockData(stockName, type);
  };

  return (
    <div className="p-8 flex flex-col items-center">
      <StockSearchForm onSubmit={handleStockSubmit} />
      {stockData && (
        <>
          <div className="mt-4 mb-2 text-center">
            <h2 className="text-2xl font-semibold">{stockName.toUpperCase()}</h2>
            <StockStat 
              label="Current Price" 
              value={currentPrice} 
              format={(v) => `$${v.toFixed(2)} (${stockSign}${Math.abs(stockPerChange).toFixed(2)}%)`}
            />
            <StockStat 
              label="Stock Delta" 
              value={stockDelta} 
              format={(v) => `${stockSign}$${Math.abs(v).toFixed(2)}`} 
            />
            <Section title="Base Stats">
              {Object.entries(baseMetrics).map(([key, value]) => {
                return (
                  <div key={key}>
                    <span>{value[0]}</span>
                    <span>{value[1].toFixed(2)}</span>
                  </div>
                );
              })}
            </Section>
          </div>
        </>
      )}
    </div>
  );
}

export default App;
