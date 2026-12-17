import { Outlet, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Export } from "./features/Export";
import { Home } from "./features/Home/Home";
import { ManualTrack } from "./features/ManualTrack";
import { Settings } from "./features/Settings";
import { useCheckIfReminderTime } from "./hooks/useCheckIfReminderTime";

export const Router = () => {
  useCheckIfReminderTime();

  return (
    <Routes>
      <Route
        path=""
        element={
          <Layout>
            <Outlet />
          </Layout>
        }
      >
        <Route index element={<Home />} />
        <Route path="manual-track" element={<ManualTrack />} />
        <Route path="export" element={<Export />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
};
