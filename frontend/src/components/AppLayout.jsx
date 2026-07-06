import { useCallback, useEffect, useMemo, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { createApiClient } from "../lib/api.js";
import { LoadingScreen } from "./LoadingScreen.jsx";
import { hasPermission, roleLabels } from "../lib/permissions.js";

const themes = [
  { id: "lavender", label: "Lavender" },
  { id: "mint", label: "Mint" },
  { id: "rose", label: "Rose Pink" }
];

export function AppLayout({ config }) {
  const { session, signOut, accessToken } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem("ck-theme") || "lavender");
  const [profileState, setProfileState] = useState({ loading: true, profile: null, permissions: [], error: null });
  const api = useMemo(
    () => createApiClient({ apiUrl: config.apiUrl, getAccessToken: accessToken }),
    [config.apiUrl, accessToken]
  );

  const loadProfile = useCallback(async () => {
    setProfileState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await api.request("/api/me");
      setProfileState({ loading: false, profile: data.profile, permissions: data.permissions || [], error: null });
    } catch (error) {
      setProfileState({ loading: false, profile: null, permissions: [], error });
    }
  }, [api]);

  useEffect(() => { loadProfile(); }, [loadProfile]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ck-theme", theme);
  }, [theme]);

  if (profileState.loading) return <LoadingScreen />;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-logo">CENTRAL<br />KRABI</div>
        <nav aria-label="เมนูหลัก">
          <NavLink end className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/">แดชบอร์ดระบบ</NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/master-data">Master Data</NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/daily-entry">บันทึกข้อมูลรายวัน</NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/scrap-sales">ขายเศษวัสดุ</NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/analytics">วิเคราะห์และกราฟ</NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/data-quality">คุณภาพข้อมูล</NavLink>
          <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/export">Export รายงาน</NavLink>
          {hasPermission(profileState.permissions, "manage_users") && (
            <NavLink className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`} to="/users">จัดการผู้ใช้งาน</NavLink>
          )}
        </nav>
        <div className="sidebar-note">Phase B<br /><strong>Data Governance</strong></div>
      </aside>

      <main className="dashboard-main">
        <header className="global-topbar">
          <div>
            <p className="eyebrow">{config.organizationName}</p>
            <strong>Waste & Resource Management</strong>
          </div>
          <div className="global-actions">
            <div className="theme-switch" aria-label="เลือกธีมสี">
              {themes.map((item) => (
                <button key={item.id} type="button" className={theme === item.id ? "selected" : ""} onClick={() => setTheme(item.id)}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="account-chip">
              <span>{(profileState.profile?.full_name || session?.user?.email || "U").slice(0, 2).toUpperCase()}</span>
              <div>
                <strong>{profileState.profile?.full_name || session?.user?.email}</strong>
                <small>{roleLabels[profileState.profile?.role] || profileState.profile?.role || "ไม่ทราบสิทธิ์"}</small>
              </div>
            </div>
            <button className="secondary-button" type="button" onClick={() => signOut()}>ออกจากระบบ</button>
          </div>
        </header>

        {profileState.error ? (
          <section className="connection-error page-error" role="alert">
            <div>
              <p className="eyebrow">Profile Error</p>
              <h2>โหลด Profile และสิทธิ์ไม่สำเร็จ</h2>
              <p>{profileState.error.message}</p>
              <code>{profileState.error.url || `${config.apiUrl}/api/me`}</code>
            </div>
            <button className="primary-button compact" type="button" onClick={loadProfile}>ลองใหม่</button>
          </section>
        ) : (
          <Outlet context={{ config, api, profile: profileState.profile, permissions: profileState.permissions, refreshProfile: loadProfile }} />
        )}
      </main>
    </div>
  );
}
