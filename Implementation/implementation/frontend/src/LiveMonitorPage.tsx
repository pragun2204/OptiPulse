import React, { useEffect, useState, useRef } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { getWsBaseUrl } from "./services/platform";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

export const LiveMonitorPage: React.FC = () => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [bpm, setBpm] = useState<number>(0);
  const [resp, setResp] = useState<number>(0);
  const [spo2, setSpO2] = useState<number>(0);

  // Real-time rolling chart state data
  const [chartData, setChartData] = useState({
    labels: Array(20).fill(""),
    datasets: [
      {
        label: "Live BVP Waveform",
        data: Array(20).fill(0),
        borderColor: "#ef4444",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
      },
    ],
  });

  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    const wsUrl = `${getWsBaseUrl()}/ws/stream`;
    ws.current = new WebSocket(wsUrl);

    ws.current.onmessage = (event) => {
      const data = JSON.parse(event.data);

      // 1. Set live video frame from Python OpenCV backend
      setImageSrc(`data:image/jpeg;base64,${data.image}`);

      // 2. Set actual computed vitals
      setBpm(data.bpm);
      setResp(data.respiration);
      setSpO2(data.spo2);

      // 3. Push real backend waveform point into the live graph buffer
      setChartData((prev) => {
        const newLabels = [
          ...prev.labels.slice(1),
          new Date().toLocaleTimeString(),
        ];
        const newData = [...prev.datasets[0].data.slice(1), data.signal_point];
        return {
          labels: newLabels,
          datasets: [{ ...prev.datasets[0], data: newData }],
        };
      });
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  return (
    <div className="flex flex-col items-center py-8 px-4 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">
        OptiPulse Live Production Stream
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full">
        {/* Camera feed & Live ECG Graph */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="border-4 border-slate-200 rounded-xl overflow-hidden shadow-lg bg-black h-[380px] flex items-center justify-center">
            {imageSrc ? (
              <img
                src={imageSrc}
                alt="Live Stream"
                className="w-full h-full object-cover"
              />
            ) : (
              <p className="text-white animate-pulse">
                Connecting to Python Backend WebSocket...
              </p>
            )}
          </div>

          {/* Real-time Dynamic Chart Container */}
          <div className="bg-white p-4 rounded-xl shadow-md h-[220px]">
            <Line
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                animation: false, // Disabling heavy animation keeps streaming smooth
                scales: {
                  x: { display: false },
                  y: { grid: { display: true } },
                },
              }}
            />
          </div>
        </div>

        {/* Vitals Sidebar Cards */}
        <div className="flex flex-col gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-blue-500 text-center">
            <h3 className="text-sm font-semibold text-gray-500 uppercase">
              Heart Rate
            </h3>
            <span className="text-6xl font-extrabold text-gray-900">
              {bpm > 0 ? bpm : "--"}
            </span>
            <span className="text-lg text-gray-400 ml-1">BPM</span>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-sky-400 text-center">
            <h3 className="text-sm font-semibold text-gray-500 uppercase">
              Respiration Rate
            </h3>
            <span className="text-6xl font-extrabold text-gray-900">
              {resp > 0 ? resp : "--"}
            </span>
            <span className="text-lg text-gray-400 ml-1">br/min</span>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-emerald-500 text-center">
            <h3 className="text-sm font-semibold text-gray-500 uppercase">
              SpO2 Level
            </h3>
            <span className="text-6xl font-extrabold text-gray-900">
              {spo2 > 0 ? spo2 : "--"}
            </span>
            <span className="text-lg text-gray-400 ml-1">%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
