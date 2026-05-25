import { DndContext, pointerWithin, useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CheckCircle2, Edit3, GripVertical, Save, Trash2, X } from 'lucide-react';
import { KANBAN_COLUMNS, PRIORITIES, PRIORITY_CLASS_MAP } from '../data/constants';
import { formatDueDate, getDueStatus } from '../utils/date';

function DroppableColumn({ column, children }) {
  const { isOver, setNodeRef } = useDroppable({
    id: `column-${column.id}`,
    data: {
      status: column.id,
      type: 'column',
    },
  });

  return (
    <div className={`kanban-column ${isOver ? 'droppable-over' : ''}`} ref={setNodeRef}>
      {children}
    </div>
  );
}

function SortableTodoCard({ id, isEditing, onClick, children }) {
  const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
    id,
    data: {
      type: 'todo',
      todoId: id,
    },
    disabled: isEditing,
  });

  const style = transform
    ? {
        transform: CSS.Transform.toString(transform),
        transition,
      }
    : { transition };

  return (
    <article
      className={`todo-card ${isEditing ? 'editing' : ''} ${isDragging ? 'dragging' : ''}`}
      ref={setNodeRef}
      style={style}
      onClick={onClick}
    >
      {children({ dragHandleProps: { ...listeners, ...attributes } })}
    </article>
  );
}

export default function TodoBoard({
  todos,
  editForm,
  editingTodoId,
  canWriteTodos,
  onDragEnd,
  onOpenTodo,
  onStartEdit,
  onEditChange,
  onSaveEdit,
  onCancelEdit,
  onDeleteTodo,
}) {
  return (
    <DndContext collisionDetection={pointerWithin} onDragEnd={onDragEnd}>
      <section className="kanban-grid" aria-label="칸반 보드">
        {KANBAN_COLUMNS.map((column) => {
          const columnTodos = todos.filter((todo) => todo.status === column.id);

          return (
            <DroppableColumn column={column} key={column.id}>
              <div className="column-header">
                <h2>{column.title}</h2>
                <span>{columnTodos.length}</span>
              </div>

              <SortableContext
                items={columnTodos.map((todo) => todo.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="todo-list">
                  {columnTodos.length === 0 && (
                    <p className="empty-column">표시할 TODO가 없습니다.</p>
                  )}

                  {columnTodos.map((todo) => {
                    const dueStatus = getDueStatus(todo.due, todo.status);
                    const isEditing = editingTodoId === todo.id;

                    return (
                      <SortableTodoCard
                        id={todo.id}
                        isEditing={isEditing || !canWriteTodos}
                        key={todo.id}
                        onClick={() => onOpenTodo(todo)}
                      >
                        {({ dragHandleProps }) =>
                          isEditing ? (
                            <EditTodoCard
                              form={editForm}
                              onCancel={onCancelEdit}
                              onChange={onEditChange}
                              onSave={() => onSaveEdit(todo.id)}
                            />
                          ) : (
                            <ReadOnlyTodoCard
                              canWriteTodos={canWriteTodos}
                              dragHandleProps={dragHandleProps}
                              dueStatus={dueStatus}
                              todo={todo}
                              onDelete={() => onDeleteTodo(todo.id)}
                              onEdit={() => onStartEdit(todo)}
                            />
                          )
                        }
                      </SortableTodoCard>
                    );
                  })}
                </div>
              </SortableContext>
            </DroppableColumn>
          );
        })}
      </section>
    </DndContext>
  );
}

function EditTodoCard({ form, onCancel, onChange, onSave }) {
  return (
    <div className="edit-card-form">
      <label>
        제목
        <input name="title" value={form.title} onChange={onChange} />
      </label>
      <label>
        설명
        <textarea name="description" rows="3" value={form.description} onChange={onChange} />
      </label>
      <label>
        담당자
        <input name="owner" value={form.owner} onChange={onChange} />
      </label>
      <div className="edit-select-grid">
        <label>
          상태
          <select name="status" value={form.status} onChange={onChange}>
            {KANBAN_COLUMNS.map((column) => (
              <option key={column.id} value={column.id}>
                {column.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          우선순위
          <select name="priority" value={form.priority} onChange={onChange}>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label>
        마감일
        <input name="due" type="date" value={form.due} onChange={onChange} />
      </label>
      <div className="edit-actions">
        <button
          className="save-edit-button"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSave();
          }}
        >
          <Save size={16} />
          저장
        </button>
        <button
          className="cancel-edit-button"
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onCancel();
          }}
        >
          <X size={16} />
          취소
        </button>
      </div>
    </div>
  );
}

function ReadOnlyTodoCard({
  canWriteTodos,
  dragHandleProps,
  dueStatus,
  todo,
  onDelete,
  onEdit,
}) {
  return (
    <>
      <div className="todo-card-header">
        <button
          className="drag-handle"
          type="button"
          aria-label="카드 이동"
          {...dragHandleProps}
          onClick={(event) => event.stopPropagation()}
        >
          <GripVertical size={16} />
        </button>
        <div className="todo-card-badges">
          <span className={`priority ${PRIORITY_CLASS_MAP[todo.priority]}`}>
            {todo.priority}
          </span>
          {dueStatus.label && (
            <span className={`due-alert ${dueStatus.className}`}>{dueStatus.label}</span>
          )}
        </div>
      </div>

      <h3>{todo.title}</h3>
      <p className="todo-description">{todo.description}</p>

      <div className="todo-meta-grid">
        <div>
          <span>담당자</span>
          <strong>{todo.owner}</strong>
        </div>
        <div>
          <span>마감일</span>
          <strong>{formatDueDate(todo.due)}</strong>
        </div>
      </div>

      <div className="todo-card-footer">
        <div className="avatar" aria-label={`담당자 ${todo.owner}`}>
          {todo.owner.slice(0, 2).toUpperCase()}
        </div>
        <div className="card-button-group">
          <button
            className="card-action-button"
            type="button"
            onClick={(event) => event.stopPropagation()}
          >
            <CheckCircle2 size={16} />
            확인
          </button>
          <button
            className="card-action-button"
            type="button"
            disabled={!canWriteTodos}
            onClick={(event) => {
              event.stopPropagation();
              onEdit();
            }}
          >
            <Edit3 size={16} />
            수정
          </button>
          <button
            className="card-action-button danger"
            type="button"
            disabled={!canWriteTodos}
            onClick={(event) => {
              event.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 size={16} />
            삭제
          </button>
        </div>
      </div>
    </>
  );
}
