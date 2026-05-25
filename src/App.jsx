import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import SummaryCards from './components/SummaryCards';
import DueAlertPanel from './components/DueAlertPanel';
import TodoForm from './components/TodoForm';
import PriorityFilter from './components/PriorityFilter';
import TodoBoard from './components/TodoBoard';
import TeamPanel from './components/TeamPanel';
import TodoDetailModal from './components/TodoDetailModal';
import {
  DEFAULT_MEMBER_FORM,
  DEFAULT_PROJECT_FORM,
  DEFAULT_TODO_FORM,
} from './data/constants';
import { mapTodoFromRow } from './data/mappers';
import {
  createActivityLog,
  createComment,
  createMember,
  createProject,
  createTodo,
  deleteMember,
  deleteTodoById,
  fetchMembers,
  fetchProjects,
  fetchTodoDetail,
  fetchTodos,
  updateMember,
  updateTodo,
  updateTodoOrder,
} from './services/taskflowService';
import { supabase, supabaseConfigError } from './supabaseClient';
import { getDueStatus } from './utils/date';
import {
  validateMemberForm,
  validateProjectForm,
  validateTodoForm,
} from './utils/validation';

function getErrorMessage(error) {
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
}

export default function App() {
  const [projects, setProjects] = useState([]);
  const [todos, setTodos] = useState([]);
  const [projectMembers, setProjectMembers] = useState([]);
  const [comments, setComments] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedTodoId, setSelectedTodoId] = useState(null);
  const [activeNavItem, setActiveNavItem] = useState('board');
  const [projectForm, setProjectForm] = useState(DEFAULT_PROJECT_FORM);
  const [todoForm, setTodoForm] = useState(DEFAULT_TODO_FORM);
  const [memberForm, setMemberForm] = useState(DEFAULT_MEMBER_FORM);
  const [editForm, setEditForm] = useState(DEFAULT_TODO_FORM);
  const [commentInput, setCommentInput] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('전체');
  const [editingTodoId, setEditingTodoId] = useState(null);
  const [projectErrors, setProjectErrors] = useState({});
  const [todoErrors, setTodoErrors] = useState({});
  const [memberErrors, setMemberErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState(supabaseConfigError);
  const [isProjectsLoading, setIsProjectsLoading] = useState(false);
  const [isTodosLoading, setIsTodosLoading] = useState(false);
  const [isMembersLoading, setIsMembersLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const selectedProject = projects.find((project) => project.id === selectedProjectId);
  const selectedTodo = todos.find((todo) => todo.id === selectedTodoId);
  const currentRole = projectMembers[0]?.role ?? 'owner';
  const canManageMembers = currentRole === 'owner';
  const canWriteTodos = currentRole === 'owner' || currentRole === 'member';

  const filteredTodos = useMemo(
    () =>
      todos
        .filter((todo) => todo.projectId === selectedProjectId)
        .filter((todo) => priorityFilter === '전체' || todo.priority === priorityFilter)
        .sort((first, second) => (first.order ?? 0) - (second.order ?? 0)),
    [todos, selectedProjectId, priorityFilter],
  );

  const dueAlertTodos = useMemo(
    () =>
      filteredTodos
        .map((todo) => ({
          ...todo,
          dueStatus: getDueStatus(todo.due, todo.status),
        }))
        .filter((todo) => todo.dueStatus.level)
        .sort((first, second) => first.dueStatus.daysLeft - second.dueStatus.daysLeft),
    [filteredTodos],
  );

  const completedCount = filteredTodos.filter((todo) => todo.status === 'done').length;

  useEffect(() => {
    if (supabaseConfigError) {
      return;
    }

    let isMounted = true;

    async function loadProjects() {
      setIsProjectsLoading(true);
      setStatusMessage('');

      try {
        const nextProjects = await fetchProjects();

        if (!isMounted) {
          return;
        }

        setProjects(nextProjects);
        setSelectedProjectId((currentId) =>
          nextProjects.some((project) => project.id === currentId)
            ? currentId
            : nextProjects[0]?.id ?? '',
        );
      } catch (error) {
        if (isMounted) {
          setStatusMessage(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsProjectsLoading(false);
        }
      }
    }

    loadProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (supabaseConfigError || !selectedProjectId) {
      setTodos([]);
      setProjectMembers([]);
      return;
    }

    let isMounted = true;

    async function loadProjectData() {
      setIsTodosLoading(true);
      setIsMembersLoading(true);
      setStatusMessage('');

      try {
        const [nextTodos, nextMembers] = await Promise.all([
          fetchTodos(selectedProjectId),
          fetchMembers(selectedProjectId),
        ]);

        if (!isMounted) {
          return;
        }

        setTodos(nextTodos);
        setProjectMembers(nextMembers);
      } catch (error) {
        if (isMounted) {
          setStatusMessage(getErrorMessage(error));
          setTodos([]);
          setProjectMembers([]);
        }
      } finally {
        if (isMounted) {
          setIsTodosLoading(false);
          setIsMembersLoading(false);
        }
      }
    }

    loadProjectData();

    return () => {
      isMounted = false;
    };
  }, [selectedProjectId]);

  useEffect(() => {
    if (!supabase || !selectedProjectId) {
      return;
    }

    const channel = supabase
      .channel(`todos-project-${selectedProjectId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'todos',
          filter: `project_id=eq.${selectedProjectId}`,
        },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            setTodos((currentTodos) =>
              currentTodos.filter((todo) => todo.id !== payload.old.id),
            );
            return;
          }

          const changedTodo = mapTodoFromRow(payload.new);

          setTodos((currentTodos) => {
            const exists = currentTodos.some((todo) => todo.id === changedTodo.id);
            return exists
              ? currentTodos.map((todo) => (todo.id === changedTodo.id ? changedTodo : todo))
              : [...currentTodos, changedTodo];
          });
        },
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          setStatusMessage('TODO 실시간 구독 연결에 실패했습니다.');
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedTodoId || !selectedProjectId || supabaseConfigError) {
      return;
    }

    let isMounted = true;

    async function loadDetail() {
      setIsDetailLoading(true);

      try {
        const detail = await fetchTodoDetail(selectedProjectId, selectedTodoId);

        if (isMounted) {
          setComments(detail.comments);
          setActivityLogs(detail.activityLogs);
        }
      } catch (error) {
        if (isMounted) {
          setStatusMessage(getErrorMessage(error));
        }
      } finally {
        if (isMounted) {
          setIsDetailLoading(false);
        }
      }
    }

    loadDetail();

    return () => {
      isMounted = false;
    };
  }, [selectedProjectId, selectedTodoId]);

  function handleNavigate(navItem, sectionId) {
    setActiveNavItem(navItem);

    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 0);
  }

  function updateForm(setForm, setErrors) {
    return (event) => {
      const { name, value } = event.target;

      setForm((currentForm) => ({
        ...currentForm,
        [name]: value,
      }));

      setErrors((currentErrors) => ({
        ...currentErrors,
        [name]: '',
      }));
    };
  }

  const handleProjectInput = updateForm(setProjectForm, setProjectErrors);
  const handleTodoInput = updateForm(setTodoForm, setTodoErrors);
  const handleMemberInput = updateForm(setMemberForm, setMemberErrors);

  const memberProps = {
    members: projectMembers,
    form: memberForm,
    errors: memberErrors,
    currentRole,
    canManageMembers,
    isLoading: isMembersLoading,
    onChange: handleMemberInput,
    onSubmit: handleMemberSubmit,
    onUpdateRole: handleUpdateMemberRole,
    onRemoveMember: handleRemoveMember,
  };

  function handleEditInput(event) {
    const { name, value } = event.target;
    setEditForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleProjectSubmit(event) {
    event.preventDefault();

    const errors = validateProjectForm(projectForm);
    setProjectErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const project = await createProject({
        name: projectForm.name.trim(),
        description: projectForm.description.trim(),
      });

      setProjects((currentProjects) => [...currentProjects, project]);
      setSelectedProjectId(project.id);
      setProjectForm(DEFAULT_PROJECT_FORM);
      setStatusMessage('');

      const owner = await createMember({
        project_id: project.id,
        email: 'owner@example.com',
        role: 'owner',
      });
      setProjectMembers([owner]);
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function handleTodoSubmit(event) {
    event.preventDefault();

    if (!canWriteTodos) {
      setStatusMessage('viewer 역할은 TODO를 생성할 수 없습니다.');
      return;
    }

    const errors = validateTodoForm(todoForm);
    setTodoErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    if (!selectedProjectId) {
      setStatusMessage('TODO를 생성할 프로젝트를 먼저 선택해주세요.');
      return;
    }

    try {
      const nextOrder = todos.filter(
        (todo) => todo.projectId === selectedProjectId && todo.status === todoForm.status,
      ).length;

      const todo = await createTodo({
        ...todoForm,
        projectId: selectedProjectId,
        title: todoForm.title.trim(),
        description: todoForm.description.trim(),
        owner: todoForm.owner.trim(),
        order: nextOrder,
      });

      setTodos((currentTodos) => [...currentTodos, todo]);
      setTodoForm(DEFAULT_TODO_FORM);
      setTodoErrors({});
      setStatusMessage('');

      await recordActivity({
        projectId: selectedProjectId,
        todoId: todo.id,
        action: 'todo_created',
        metadata: { title: todo.title },
      });
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function handleMemberSubmit(event) {
    event.preventDefault();

    if (!canManageMembers) {
      setStatusMessage('owner 역할만 팀원을 초대할 수 있습니다.');
      return;
    }

    const errors = validateMemberForm(memberForm, selectedProjectId);
    setMemberErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const member = await createMember({
        project_id: selectedProjectId,
        email: memberForm.email.trim().toLowerCase(),
        role: memberForm.role,
      });

      setProjectMembers((currentMembers) => [...currentMembers, member]);
      setMemberForm(DEFAULT_MEMBER_FORM);
      setMemberErrors({});
      setStatusMessage('');
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function handleUpdateMemberRole(memberId, role) {
    if (!canManageMembers) {
      setStatusMessage('owner 역할만 팀원 역할을 변경할 수 있습니다.');
      return;
    }

    try {
      const member = await updateMember(memberId, role);
      setProjectMembers((currentMembers) =>
        currentMembers.map((currentMember) =>
          currentMember.id === memberId ? member : currentMember,
        ),
      );
      setStatusMessage('');
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function handleRemoveMember(memberId) {
    if (!canManageMembers) {
      setStatusMessage('owner 역할만 팀원을 제거할 수 있습니다.');
      return;
    }

    try {
      await deleteMember(memberId);
      setProjectMembers((currentMembers) =>
        currentMembers.filter((member) => member.id !== memberId),
      );
      setStatusMessage('');
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  function startEditTodo(todo) {
    setEditingTodoId(todo.id);
    setEditForm({
      title: todo.title,
      description: todo.description,
      owner: todo.owner,
      status: todo.status,
      priority: todo.priority,
      due: todo.due,
    });
  }

  function cancelEditTodo() {
    setEditingTodoId(null);
    setEditForm(DEFAULT_TODO_FORM);
  }

  async function saveEditTodo(todoId) {
    if (!canWriteTodos) {
      setStatusMessage('viewer 역할은 TODO를 수정할 수 없습니다.');
      return;
    }

    const errors = validateTodoForm(editForm);

    if (Object.keys(errors).length > 0) {
      setStatusMessage(Object.values(errors)[0]);
      return;
    }

    try {
      const currentTodo = todos.find((todo) => todo.id === todoId);
      const nextTodo = {
        projectId: selectedProjectId,
        title: editForm.title.trim(),
        description: editForm.description.trim(),
        owner: editForm.owner.trim(),
        status: editForm.status,
        priority: editForm.priority,
        due: editForm.due,
        order:
          currentTodo?.status === editForm.status
            ? currentTodo.order
            : todos.filter(
                (todo) => todo.projectId === selectedProjectId && todo.status === editForm.status,
              ).length,
      };

      const updatedTodo = await updateTodo(todoId, nextTodo);

      setTodos((currentTodos) =>
        currentTodos.map((todo) => (todo.id === todoId ? updatedTodo : todo)),
      );
      cancelEditTodo();
      setStatusMessage('');

      await recordActivity({
        projectId: selectedProjectId,
        todoId,
        action: 'todo_updated',
        metadata: { title: updatedTodo.title, status: updatedTodo.status },
      });
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function handleDeleteTodo(todoId) {
    if (!canWriteTodos) {
      setStatusMessage('viewer 역할은 TODO를 삭제할 수 없습니다.');
      return;
    }

    const todo = todos.find((currentTodo) => currentTodo.id === todoId);

    try {
      await deleteTodoById(todoId);
      setTodos((currentTodos) => currentTodos.filter((currentTodo) => currentTodo.id !== todoId));
      setStatusMessage('');

      if (selectedTodoId === todoId) {
        closeTodoDetail();
      }

      if (todo) {
        await recordActivity({
          projectId: todo.projectId,
          todoId: null,
          action: 'todo_deleted',
          metadata: { title: todo.title },
        });
      }
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function handleDragEnd(event) {
    if (!canWriteTodos) {
      setStatusMessage('viewer 역할은 TODO를 이동할 수 없습니다.');
      return;
    }

    const { active, over } = event;

    if (!over) {
      return;
    }

    const draggedTodo = todos.find((todo) => todo.id === active.id);
    const targetTodo = todos.find((todo) => todo.id === over.id);
    const targetStatus = over.data.current?.status ?? targetTodo?.status;

    if (!draggedTodo || !targetStatus || draggedTodo.status === targetStatus) {
      return;
    }

    try {
      const nextOrder = todos.filter(
        (todo) => todo.projectId === draggedTodo.projectId && todo.status === targetStatus,
      ).length;

      await updateTodoOrder(draggedTodo.id, targetStatus, nextOrder);

      setTodos((currentTodos) =>
        currentTodos.map((todo) =>
          todo.id === draggedTodo.id
            ? { ...todo, status: targetStatus, order: nextOrder }
            : todo,
        ),
      );
      setStatusMessage('');

      await recordActivity({
        projectId: draggedTodo.projectId,
        todoId: draggedTodo.id,
        action: 'todo_moved',
        metadata: { title: draggedTodo.title, from: draggedTodo.status, to: targetStatus },
      });
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  function openTodoDetail(todo) {
    if (!editingTodoId && todo?.id) {
      setSelectedTodoId(todo.id);
    }
  }

  function closeTodoDetail() {
    setSelectedTodoId(null);
    setComments([]);
    setActivityLogs([]);
    setCommentInput('');
  }

  async function handleCommentSubmit(event) {
    event.preventDefault();

    const content = commentInput.trim();

    if (!content) {
      setStatusMessage('댓글 내용을 입력해주세요.');
      return;
    }

    if (!selectedTodoId || !selectedProjectId) {
      return;
    }

    try {
      const comment = await createComment(selectedTodoId, content);
      setComments((currentComments) => [comment, ...currentComments]);
      setCommentInput('');
      setStatusMessage('');

      await recordActivity({
        projectId: selectedProjectId,
        todoId: selectedTodoId,
        action: 'comment_created',
        metadata: { title: selectedTodo?.title ?? 'TODO', content },
      });
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  async function recordActivity(activity) {
    try {
      const log = await createActivityLog(activity);

      if (activity.projectId === selectedProjectId) {
        setActivityLogs((currentLogs) => [log, ...currentLogs].slice(0, 30));
      }
    } catch (error) {
      setStatusMessage(getErrorMessage(error));
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeNavItem={activeNavItem}
        isProjectsLoading={isProjectsLoading}
        memberProps={memberProps}
        projectErrors={projectErrors}
        projectForm={projectForm}
        projects={projects}
        selectedProjectId={selectedProjectId}
        onNavigate={handleNavigate}
        onProjectInput={handleProjectInput}
        onProjectSubmit={handleProjectSubmit}
        onSelectProject={setSelectedProjectId}
      />

      <div className="workspace">
        <Topbar selectedProject={selectedProject} />

        <main className="board" id="board-section" aria-label="TODO 보드">
          {statusMessage && (
            <section className="connection-error" role="alert">
              {statusMessage}
            </section>
          )}

          {(isProjectsLoading || isTodosLoading) && (
            <section className="loading-panel" aria-live="polite">
              {isProjectsLoading
                ? '프로젝트를 불러오는 중입니다.'
                : 'TODO를 불러오는 중입니다.'}
            </section>
          )}

          {activeNavItem === 'team' && <TeamPanel {...memberProps} />}

          <SummaryCards
            completedCount={completedCount}
            memberCount={projectMembers.length}
            todoCount={filteredTodos.length}
          />
          <DueAlertPanel todos={dueAlertTodos} />
          <TodoForm
            canWriteTodos={canWriteTodos}
            errors={todoErrors}
            form={todoForm}
            onChange={handleTodoInput}
            onSubmit={handleTodoSubmit}
          />
          <PriorityFilter value={priorityFilter} onChange={setPriorityFilter} />
          <TodoBoard
            canWriteTodos={canWriteTodos}
            editingTodoId={editingTodoId}
            editForm={editForm}
            todos={filteredTodos}
            onCancelEdit={cancelEditTodo}
            onDeleteTodo={handleDeleteTodo}
            onDragEnd={handleDragEnd}
            onEditChange={handleEditInput}
            onOpenTodo={openTodoDetail}
            onSaveEdit={saveEditTodo}
            onStartEdit={startEditTodo}
          />
        </main>
      </div>

      <TodoDetailModal
        activityLogs={activityLogs}
        commentInput={commentInput}
        comments={comments}
        isLoading={isDetailLoading}
        todo={selectedTodo}
        onClose={closeTodoDetail}
        onCommentChange={setCommentInput}
        onCommentSubmit={handleCommentSubmit}
      />
    </div>
  );
}
