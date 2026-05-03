import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.jsx";
import "./index.css";

// ===== Error Boundary Fallback =====
function ErrorFallback({ error }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50 p-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 max-w-md w-full">
        <h1 className="text-xl font-bold text-red-600 mb-3">
          ⚠️ Ứng dụng gặp lỗi
        </h1>

        <p className="text-gray-700 mb-3">
          React đã khởi động nhưng có lỗi trong App.
        </p>

        <pre className="text-sm bg-gray-100 p-3 rounded overflow-auto">
          {error?.toString()}
        </pre>
      </div>
    </div>
  );
}

// ===== React Error Boundary =====
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React Error:", error);
    console.error(errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}

// ===== Service Worker =====
//if ("serviceWorker" in navigator) {
//  window.addEventListener("load", () => {
//    navigator.serviceWorker
//      .register("/sw.js")
//      .then(() => {
//        console.log("✅ Service Worker registered");
//      })
//      .catch((err) => {
//        console.warn("❌ Service Worker error:", err);
//      });
//  });
//}

// ===== Mount React =====
const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Không tìm thấy #root trong index.html");
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);