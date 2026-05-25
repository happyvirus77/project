import { CalendarDays, LayoutDashboard, ListChecks, Settings, Users } from 'lucide-react';
import ProjectPanel from './ProjectPanel';
import TeamPanel from './TeamPanel';

export default function Sidebar({
  activeNavItem,
  onNavigate,
  projects,
  selectedProjectId,
  onSelectProject,
  projectForm,
  projectErrors,
  onProjectInput,
  onProjectSubmit,
  isProjectsLoading,
  memberProps,
}) {
  const navItems = [
    { id: 'board', label: '보드', icon: LayoutDashboard, targetId: 'board-section' },
    { id: 'schedule', label: '일정', icon: CalendarDays, targetId: 'due-alert-section' },
    { id: 'team', label: '팀', icon: Users, targetId: 'team-workspace-section' },
    { id: 'settings', label: '설정', icon: Settings, targetId: 'project-settings-section' },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <ListChecks size={22} />
        </div>
        <div>
          <strong>Taskflow</strong>
          <span>Team workspace</span>
        </div>
      </div>

      <nav className="nav-list" aria-label="주요 메뉴">
        {navItems.map(({ id, label, icon: Icon, targetId }) => (
          <button
            className={`nav-item ${activeNavItem === id ? 'active' : ''}`}
            key={id}
            type="button"
            onClick={() => onNavigate(id, targetId)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      <ProjectPanel
        form={projectForm}
        errors={projectErrors}
        isLoading={isProjectsLoading}
        projects={projects}
        selectedProjectId={selectedProjectId}
        onChange={onProjectInput}
        onSelectProject={onSelectProject}
        onSubmit={onProjectSubmit}
      />

      <TeamPanel compact {...memberProps} />
    </aside>
  );
}
