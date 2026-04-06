import { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip
} from "chart.js";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Legend, Tooltip);

// Backend API
const API = "https://crypto-project-kmkq.onrender.com";

function App() {
  const [coin, setCoin] = useState("bitcoin");
  const [price, setPrice] = useState(null);
  const [livePrice, setLivePrice] = useState(null);
  const [high, setHigh] = useState(null);
  const [low, setLow] = useState(null);
  const [volume, setVolume] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(`${API}/predict/${coin}`, {
          timeout: 30000
        });

        setPrice(res.data.predicted_price);
        setLivePrice(res.data.live_price);
        setHigh(res.data.high);
        setLow(res.data.low);
        setVolume(res.data.volume);
        setHistory(res.data.history || []);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch data from server");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [coin]);

  const chartData = {
    labels: [...history.map((_, i) => `Day ${i + 1}`), "Next"],
    datasets: [
      {
        label: "Price History",
        data: history,
        borderColor: "#00ffcc",
        borderWidth: 2,
        tension: 0.3
      },
      {
        label: "Prediction",
        data: [...Array(history.length).fill(null), price],
        borderColor: "#ffcc00",
        borderWidth: 2
      }
    ]
  };

  const getDiff = () => {
    if (price == null || livePrice == null) return "0.00";
    return ((price - livePrice) / livePrice * 100).toFixed(2);
  };

  return (
    <div style={styles.container}>
      <h1>Crypto Dashboard</h1>

      <select
        value={coin}
        onChange={(e) => setCoin(e.target.value)}
        style={styles.select}
      >
        <option value="bitcoin">Bitcoin</option>
        <option value="ethereum">Ethereum</option>
        <option value="dogecoin">Dogecoin</option>
        <option value="solana">Solana</option>
        <option value="xrp">XRP</option>
      </select>

      {loading ? (
        <h2>Fetching data...</h2>
      ) : error ? (
        <h2 style={{ color: "red" }}>{error}</h2>
      ) : (
        <>
          <div style={styles.grid}>
            <Card title="Current" value={format(livePrice)} />
            <Card title="Predicted" value={format(price)} />
            <Card title="High" value={format(high)} />
            <Card title="Low" value={format(low)} />
            <Card
              title="Volume"
              value={volume ? volume.toLocaleString() : "N/A"}
            />
            <Card
              title="Difference"
              value={`${getDiff()}%`}
              color={price < livePrice ? "red" : "lightgreen"}
            />
          </div>

          <div style={styles.chart}>
            <Line data={chartData} />
          </div>
        </>
      )}
    </div>
  );
}

// Safe formatter
const format = (val) => {
  if (val === null || val === undefined) return "N/A";
  return `$${Number(val).toFixed(2)}`;
};

// Card Component
function Card({ title, value, color = "white" }) {
  return (
    <div style={styles.card}>
      <h3>{title}</h3>
      <p style={{ fontSize: "20px", color }}>{value}</p>
    </div>
  );
}

// Styles
const styles = {
  container: {
    backgroundColor: "#0d1117",
    color: "white",
    minHeight: "100vh",
    padding: "20px",
    textAlign: "center"
  },
  select: {
    padding: "10px",
    marginBottom: "20px",
    borderRadius: "5px"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "20px",
    marginBottom: "30px"
  },
  card: {
    backgroundColor: "#161b22",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 0 10px rgba(0,0,0,0.5)"
  },
  chart: {
    width: "85%",
    margin: "auto"
  }
};

export default App;