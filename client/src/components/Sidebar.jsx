import { NavLink } from "react-router-dom";

const UsersIcon = () => (
  <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
  </svg>
);

const PlusIcon = () => (
  <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 5v14M5 12h14" />
  </svg>
);

const SearchIcon = () => (
  <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
  </svg>
);

const SparkIcon = () => (
  <svg className="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 3l14 9-14 9V3z" />
  </svg>
);

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>TalentFilter</h1>
        <span>Candidate Shortlisting</span>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
          <UsersIcon /> All Candidates
        </NavLink>
        <NavLink to="/add" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
          <PlusIcon /> Add Candidate
        </NavLink>
        <NavLink to="/match" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
          <SearchIcon /> Match & Shortlist
        </NavLink>
        <NavLink to="/ai-match" className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}>
          <SparkIcon /> AI Shortlisting
        </NavLink>
      </nav>
    </aside>
  );
}
