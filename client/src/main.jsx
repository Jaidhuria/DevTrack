import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  return (
    <div>
      <h1>DevTrack</h1>
      <p>Developer Career Operating System</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);