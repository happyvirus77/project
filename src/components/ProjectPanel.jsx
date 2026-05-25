import { Plus } from 'lucide-react';

export default function ProjectPanel({
  form,
  errors,
  isLoading,
  projects,
  selectedProjectId,
  onChange,
  onSelectProject,
  onSubmit,
}) {
  return (
    <section
      className="project-panel"
      id="project-settings-section"
      aria-label="팀 프로젝트 목록"
    >
      <div className="section-title">
        <span>Team Projects</span>
      </div>

      <form className="project-form" onSubmit={onSubmit} noValidate>
        <label>
          프로젝트명
          <input
            name="name"
            type="text"
            value={form.name}
            placeholder="예: 모바일 앱 개선"
            aria-invalid={Boolean(errors.name)}
            onChange={onChange}
          />
        </label>
        {errors.name && <p className="form-error">{errors.name}</p>}

        <label>
          프로젝트 설명
          <textarea
            name="description"
            value={form.description}
            placeholder="프로젝트 목표와 범위를 입력하세요"
            rows="3"
            aria-invalid={Boolean(errors.description)}
            onChange={onChange}
          />
        </label>
        {errors.description && <p className="form-error">{errors.description}</p>}

        <button className="create-project-button" type="submit">
          <Plus size={17} />
          생성
        </button>
      </form>

      <div className="project-list">
        {isLoading && <p className="loading-message">프로젝트를 불러오는 중입니다.</p>}
        {!isLoading && projects.length === 0 && (
          <p className="loading-message">프로젝트가 없습니다. 새 프로젝트를 만들어주세요.</p>
        )}
        {projects.map((project) => {
          const isSelected = project.id === selectedProjectId;

          return (
            <button
              className={`project-card ${isSelected ? 'selected' : ''}`}
              key={project.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectProject(project.id)}
            >
              <div className="project-card-top">
                <strong>{project.name}</strong>
                <span>{project.status}</span>
              </div>
              <p>{project.description}</p>
              <div className="progress-track">
                <div style={{ width: `${project.progress}%` }} />
              </div>
              <div className="project-meta">
                <span>{project.progress}% 완료</span>
                <span>{project.members}명 참여</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
