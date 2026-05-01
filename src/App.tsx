import { Routes, Route } from "react-router-dom";
import { MainLayout } from "./components/MainLayout";
import LogMock from "./pages/LogMock";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import History from "./pages/History";
import MockDetails from "./pages/MockDetails";
import Compare from "./pages/Compare";
import Planner from "./pages/Planner";
import Motivation from "./pages/Motivation";
import ErrorVault from "./pages/ErrorVault";
import Strategy from "./pages/Strategy";
import Syllabus from "./pages/Syllabus";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/new-mock" element={<LogMock />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/mock/:id" element={<MockDetails />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/motivation" element={<Motivation />} />
        <Route path="/vault" element={<ErrorVault />} />
        <Route path="/strategy" element={<Strategy />} />
        <Route path="/syllabus" element={<Syllabus />} />
      </Route>
    </Routes>
  );
}

export default App;
