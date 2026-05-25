import { Plus } from 'lucide-react';
import { KANBAN_COLUMNS, PRIORITIES } from '../data/constants';

export default function TodoForm({ form, errors, canWriteTodos, onChange, onSubmit }) {
  return (
    <section className="todo-form-panel" aria-label="TODO 생성">
      <div className="section-title">
        <span>New Todo</span>
      </div>
      {!canWriteTodos && (
        <p className="permission-note">viewer 역할은 TODO를 조회만 할 수 있습니다.</p>
      )}

      <form className="todo-form" onSubmit={onSubmit} noValidate>
        <label>
          제목
          <input
            name="title"
            type="text"
            value={form.title}
            placeholder="예: 고객 피드백 정리"
            aria-invalid={Boolean(errors.title)}
            disabled={!canWriteTodos}
            onChange={onChange}
          />
        </label>
        {errors.title && <p className="form-error">{errors.title}</p>}

        <label className="wide-field">
          설명
          <textarea
            name="description"
            value={form.description}
            placeholder="업무 내용을 입력하세요"
            rows="3"
            aria-invalid={Boolean(errors.description)}
            disabled={!canWriteTodos}
            onChange={onChange}
          />
        </label>
        {errors.description && <p className="form-error wide-error">{errors.description}</p>}

        <label>
          담당자
          <input
            name="owner"
            type="text"
            value={form.owner}
            placeholder="예: MJ"
            aria-invalid={Boolean(errors.owner)}
            disabled={!canWriteTodos}
            onChange={onChange}
          />
        </label>
        {errors.owner && <p className="form-error">{errors.owner}</p>}

        <label>
          상태
          <select
            name="status"
            value={form.status}
            disabled={!canWriteTodos}
            onChange={onChange}
          >
            {KANBAN_COLUMNS.map((column) => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>
        </label>

        <label>
          우선순위
          <select
            name="priority"
            value={form.priority}
            disabled={!canWriteTodos}
            onChange={onChange}
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>

        <label>
          마감일
          <input
            name="due"
            type="date"
            value={form.due}
            aria-invalid={Boolean(errors.due)}
            disabled={!canWriteTodos}
            onChange={onChange}
          />
        </label>
        {errors.due && <p className="form-error">{errors.due}</p>}

        <button className="create-todo-button" type="submit" disabled={!canWriteTodos}>
          <Plus size={18} />
          TODO 생성
        </button>
      </form>
    </section>
  );
}
