export function formatDueDate(dateString) {
  if (!dateString) {
    return '마감일 없음';
  }

  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${dateString}T00:00:00`));
}

export function formatDateTime(dateString) {
  if (!dateString) {
    return '';
  }

  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}

export function getDueStatus(dateString, status) {
  if (!dateString || status === 'done') {
    return { className: '', label: '', level: '', daysLeft: null };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(`${dateString}T00:00:00`);
  const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { className: 'due-overdue', label: '지연', level: 'overdue', daysLeft: diffDays };
  }

  if (diffDays === 0) {
    return { className: 'due-today', label: '오늘 마감', level: 'today', daysLeft: diffDays };
  }

  if (diffDays <= 3) {
    return { className: 'due-soon', label: '3일 이내', level: 'soon', daysLeft: diffDays };
  }

  return { className: '', label: '', level: '', daysLeft: null };
}

export function getDueMessage(dueStatus) {
  if (dueStatus.level === 'overdue') {
    return `${Math.abs(dueStatus.daysLeft)}일 지연`;
  }

  if (dueStatus.level === 'today') {
    return '오늘 마감';
  }

  if (dueStatus.level === 'soon') {
    return `${dueStatus.daysLeft}일 남음`;
  }

  return '';
}
