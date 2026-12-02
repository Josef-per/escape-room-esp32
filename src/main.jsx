import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import LandingPage from "./App";
import Blogger from "./pages/Phase 1/Blogger";
import PaintStore from "./pages/Phase 2/PaintStore";
import BoardHome from "./pages/Phase 3/BoardHome";
import BoardRules from "./pages/Phase 3/BoardRules";
import BoardGallery from "./pages/Phase 3/BoardGallery";
import Final from "./pages/Final/Final";
import Derrota from "./pages/Derrota/Derrota";

import { ESP32Provider } from "./context/ESP32Context";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ESP32Provider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/Phase1" element={<Blogger />} />
          <Route path="/Phase2" element={<PaintStore />} />
          <Route path="/Phase3" element={<BoardHome />} />
          <Route path="/Phase3-rules" element={<BoardRules />} />
          <Route path="/Phase3-gallery" element={<BoardGallery />} />
          <Route path="/final" element={<Final />} />
          <Route path="/derrota" element={<Derrota />} />
        </Routes>
      </ESP32Provider>
    </BrowserRouter>
  </StrictMode>
);
