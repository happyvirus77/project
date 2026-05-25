export const KANBAN_COLUMNS = [
  { id: 'todo', title: '해야 할 일' },
  { id: 'inProgress', title: '진행 중' },
  { id: 'review', title: '검토 중' },
  { id: 'done', title: '완료' },
];

export const PRIORITIES = ['낮음', '보통', '높음', '긴급'];
export const PRIORITY_FILTERS = ['전체', ...PRIORITIES];

export const PRIORITY_CLASS_MAP = {
  긴급: 'priority-urgent',
  높음: 'priority-high',
  보통: 'priority-medium',
  낮음: 'priority-low',
};

export const MEMBER_ROLES = ['owner', 'member', 'viewer'];

export const DEFAULT_TODO_FORM = {
  title: '',
  description: '',
  owner: '',
  status: 'todo',
  priority: '보통',
  due: '',
};

export const DEFAULT_MEMBER_FORM = {
  email: '',
  role: 'member',
};

export const DEFAULT_PROJECT_FORM = {
  name: '',
  description: '',
};
