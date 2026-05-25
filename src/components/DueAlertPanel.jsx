import { formatDueDate, getDueMessage } from '../utils/date';

export default function DueAlertPanel({ todos }) {
  return (
    <section className="due-alert-panel" id="due-alert-section" aria-label="마감일 알림">
      <div className="due-alert-heading">
        <div>
          <p className="filter-label">마감일 알림</p>
          <strong>임박 업무 {todos.length}개</strong>
        </div>
        <span>오늘 마감, 3일 이내, 마감일이 지난 업무</span>
      </div>

      {todos.length > 0 ? (
        <div className="due-alert-list">
          {todos.map((todo) => (
            <article className="due-alert-item" key={todo.id}>
              <span className={`due-alert ${todo.dueStatus.className}`}>
                {todo.dueStatus.label}
              </span>
              <div>
                <strong>{todo.title}</strong>
                <p>
                  {formatDueDate(todo.due)} · {getDueMessage(todo.dueStatus)}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="due-alert-empty">마감 임박 업무가 없습니다.</p>
      )}
    </section>
  );
}
