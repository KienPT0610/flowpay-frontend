import { useState } from "react";
import { CustomConnectBtn } from "../CustomConnectBtn";

export default function Header() {
  const [viewMode, setViewMode] = useState<"employer" | "employee">("employee");

  return (
    <nav className="flex flex-col md:flex-row justify-between items-center mb-12 gap-4">
      <div className="flex items-center gap-4">
        <h1 className="text-3xl font-black bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
          🌊 FlowPay
        </h1>

        {/* Switcher Role (Demo) */}
        <div className="flex bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => setViewMode("employee")}
            className={`px-4 py-1 rounded-md text-sm font-bold transition ${
              viewMode === "employee"
                ? "bg-gray-700 text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Employee
          </button>
          <button
            onClick={() => setViewMode("employer")}
            className={`px-4 py-1 rounded-md text-sm font-bold transition ${
              viewMode === "employer"
                ? "bg-gray-700 text-white shadow"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Employer
          </button>
        </div>
      </div>

      <CustomConnectBtn />
    </nav>
  );
}
