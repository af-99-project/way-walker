import { createRoot } from "react-dom/client";
import React from "react";

// 에뮬레이터 연결이 Auth 사용보다 먼저 일어나야 해서 가장 위에서 불러옵니다.
import "./firbase";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
