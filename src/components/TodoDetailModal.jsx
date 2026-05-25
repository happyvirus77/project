import { X } from 'lucide-react';
import { KANBAN_COLUMNS, PRIORITY_CLASS_MAP } from '../data/constants';
import { formatDateTime, formatDueDate } from '../utils/date';

function getActivityText(log) {
  const title = log.metadata?.title ? `"${log.metadata.title}"` : 'TODO';

  const labels = {
    todo_created: '생성',
    todo_updated: '수정',
    todo_moved: '이동',
    todo_deleted: '삭제',
    comment_created: '댓글 작성',
  };

  return `${title} ${labels[log.action] ?? log.action}`;
}

export default function TodoDetailModal({
  todo,
  comments,
  activityLogs,
  commentInput,
  isLoading,
  onClose,
  onCommentChange,
  onCommentSubmit,
}) {
  if (!todo) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <section
        className="todo-detail-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="todo-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <span className={`priority ${PRIORITY_CLASS_MAP[todo.priority]}`}>
              {todo.priority}
            </span>
            <h2 id="todo-detail-title">{todo.title}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="닫기" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <p className="modal-description">{todo.description}</p>

        <div className="modal-meta-grid">
          <div>
            <span>담당자</span>
            <strong>{todo.owner}</strong>
          </div>
          <div>
            <span>상태</span>
            <strong>{KANBAN_COLUMNS.find((column) => column.id === todo.status)?.title}</strong>
          </div>
          <div>
            <span>마감일</span>
            <strong>{formatDueDate(todo.due)}</strong>
          </div>
        </div>

        <div className="modal-columns">
          <section className="modal-section">
            <div className="section-title">
              <span>Comments</span>
            </div>
            <form className="comment-form" onSubmit={onCommentSubmit}>
              <textarea
                value={commentInput}
                rows="3"
                placeholder="댓글을 입력하세요"
                onChange={(event) => onCommentChange(event.target.value)}
              />
              <button className="create-todo-button" type="submit">
                댓글 작성
              </button>
            </form>

            <div className="comment-list">
              {isLoading && <p className="loading-message">상세 정보를 불러오는 중입니다.</p>}
              {!isLoading && comments.length === 0 && (
                <p className="empty-column">댓글이 없습니다.</p>
              )}
              {comments.map((comment) => (
                <article className="comment-item" key={comment.id}>
                  <div>
                    <strong>{comment.author_name}</strong>
                    <span>{formatDateTime(comment.created_at)}</span>
                  </div>
                  <p>{comment.content}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="modal-section">
            <div className="section-title">
              <span>Activity</span>
            </div>
            <div className="activity-list">
              {activityLogs.length === 0 && (
                <p className="empty-column">활동 로그가 없습니다.</p>
              )}
              {activityLogs.map((log) => (
                <article className="activity-item" key={log.id}>
                  <strong>{getActivityText(log)}</strong>
                  <span>{formatDateTime(log.created_at)}</span>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
