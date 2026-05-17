import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import CandidatesPage from "./pages/CandidatesPage";
import AddCandidatePage from "./pages/AddCandidatePage";
import MatchPage from "./pages/MatchPage";
import AIMatchPage from "./pages/AIMatchPage";

export default function App() {
  return (
    <BrowserRouter>
      <div className="layout">
        <Sidebar />
        <main className="main">
          <Routes>
            <Route path="/" element={<CandidatesPage />} />
            <Route path="/add" element={<AddCandidatePage />} />
            <Route path="/match" element={<MatchPage />} />
            <Route path="/ai-match" element={<AIMatchPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
