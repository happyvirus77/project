import { MEMBER_ROLES } from '../data/constants';

export default function TeamPanel({
  compact = false,
  members,
  form,
  errors,
  currentRole,
  canManageMembers,
  isLoading,
  onChange,
  onSubmit,
  onUpdateRole,
  onRemoveMember,
}) {
  const sectionClassName = compact ? 'member-panel' : 'team-workspace-panel';
  const listClassName = compact ? 'member-list' : 'team-member-grid';
  const itemClassName = compact ? 'member-item' : 'team-member-card';
  const formClassName = compact ? 'member-form' : 'team-invite-form';

  return (
    <section
      className={sectionClassName}
      id={compact ? 'member-section' : 'team-workspace-section'}
      aria-label="프로젝트 팀원 관리"
    >
      <div className={compact ? 'section-title' : 'team-workspace-header'}>
        {compact ? (
          <span>Members</span>
        ) : (
          <div>
            <p className="eyebrow">Team</p>
            <h2>팀원 목록</h2>
          </div>
        )}
        {!compact && (
          <div className="role-status compact">
            <span>현재 권한</span>
            <strong>{currentRole}</strong>
          </div>
        )}
      </div>

      {compact && (
        <div className="role-status">
          <span>현재 권한</span>
          <strong>{currentRole}</strong>
        </div>
      )}

      <form className={formClassName} onSubmit={onSubmit} noValidate>
        <label>
          이메일
          <input
            name="email"
            type="email"
            value={form.email}
            placeholder="member@example.com"
            disabled={!canManageMembers}
            aria-invalid={Boolean(errors.email)}
            onChange={onChange}
          />
        </label>
        {compact && errors.email && <p className="form-error">{errors.email}</p>}
        <label>
          역할
          <select
            name="role"
            value={form.role}
            disabled={!canManageMembers}
            onChange={onChange}
          >
            {MEMBER_ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
        <button className="create-project-button" type="submit" disabled={!canManageMembers}>
          초대
        </button>
        {!compact && errors.email && <p className="form-error">{errors.email}</p>}
      </form>

      {!canManageMembers && (
        <p className="permission-note">owner 역할만 팀원을 초대하거나 역할을 변경할 수 있습니다.</p>
      )}

      <div className={listClassName}>
        {isLoading && <p className="loading-message">팀원을 불러오는 중입니다.</p>}
        {!isLoading && members.length === 0 && (
          <p className="empty-column">
            등록된 팀원이 없습니다. 초대 폼으로 팀원을 추가해주세요.
          </p>
        )}
        {members.map((member) => (
          <article className={itemClassName} key={member.id}>
            <div>
              <strong>{member.email}</strong>
              <span>{member.role}</span>
            </div>
            <select
              value={member.role}
              disabled={!canManageMembers}
              onChange={(event) => onUpdateRole(member.id, event.target.value)}
            >
              {MEMBER_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
            <button
              className="card-action-button danger"
              type="button"
              disabled={!canManageMembers}
              onClick={() => onRemoveMember(member.id)}
            >
              제거
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
