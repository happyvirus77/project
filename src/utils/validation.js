export function validateProjectForm(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = '프로젝트명을 입력해주세요.';
  }

  if (!form.description.trim()) {
    errors.description = '프로젝트 설명을 입력해주세요.';
  }

  return errors;
}

export function validateTodoForm(form) {
  const errors = {};

  if (!form.title.trim()) {
    errors.title = '제목을 입력해주세요.';
  }

  if (!form.description.trim()) {
    errors.description = '설명을 입력해주세요.';
  }

  if (!form.owner.trim()) {
    errors.owner = '담당자를 입력해주세요.';
  }

  if (!form.due) {
    errors.due = '마감일을 선택해주세요.';
  }

  return errors;
}

export function validateMemberForm(form, selectedProjectId) {
  const errors = {};
  const email = form.email.trim();

  if (!selectedProjectId) {
    errors.email = '프로젝트를 먼저 선택해주세요.';
  } else if (!email) {
    errors.email = '초대할 이메일을 입력해주세요.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = '올바른 이메일 형식으로 입력해주세요.';
  }

  return errors;
}
