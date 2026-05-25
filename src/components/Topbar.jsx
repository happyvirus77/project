import { Bell, Search } from 'lucide-react';

export default function Topbar({ selectedProject }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">협업 TODO 관리</p>
        <h1>{selectedProject?.name ?? '프로젝트를 선택해주세요'}</h1>
      </div>
      <div className="topbar-actions">
        <label className="search-box" aria-label="업무 검색">
          <Search size={18} />
          <input type="search" placeholder="업무, 프로젝트 검색" />
        </label>
        <button className="icon-button" type="button" aria-label="알림">
          <Bell size={18} />
        </button>
      </div>
    </header>
  );
}
