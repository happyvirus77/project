export function mapProjectFromRow(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    status: row.status ?? '계획중',
    progress: row.progress ?? 0,
    members: row.members ?? 0,
  };
}

export function mapTodoFromRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    projectId: row.project_id,
    owner: row.owner ?? '',
    due: row.due_date ?? '',
    priority: row.priority ?? '보통',
    status: row.status ?? 'todo',
    order: row.order_index ?? 0,
  };
}

export function mapTodoToRow(todo) {
  return {
    project_id: todo.projectId,
    title: todo.title,
    description: todo.description,
    owner: todo.owner,
    due_date: todo.due,
    priority: todo.priority,
    status: todo.status,
    order_index: todo.order,
  };
}

export function mapProjectMemberFromRow(row) {
  return {
    id: row.id,
    projectId: row.project_id,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
  };
}
