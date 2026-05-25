import { supabase } from '../supabaseClient';
import {
  mapProjectFromRow,
  mapProjectMemberFromRow,
  mapTodoFromRow,
  mapTodoToRow,
} from '../data/mappers';

function assertSupabase() {
  if (!supabase) {
    throw new Error('Supabase 클라이언트가 초기화되지 않았습니다. .env 설정을 확인해주세요.');
  }
}

function throwIfError(error, fallbackMessage) {
  if (error) {
    throw new Error(`${fallbackMessage}: ${error.message}`);
  }
}

export async function fetchProjects() {
  assertSupabase();

  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: true });

  throwIfError(error, '프로젝트를 불러오지 못했습니다');
  return (data ?? []).map(mapProjectFromRow);
}

export async function createProject(project) {
  assertSupabase();

  const { data, error } = await supabase
    .from('projects')
    .insert(project)
    .select('*')
    .single();

  throwIfError(error, '프로젝트 생성 실패');
  return mapProjectFromRow(data);
}

export async function fetchTodos(projectId) {
  assertSupabase();

  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .eq('project_id', projectId)
    .order('order_index', { ascending: true });

  throwIfError(error, 'TODO를 불러오지 못했습니다');
  return (data ?? []).map(mapTodoFromRow);
}

export async function createTodo(todo) {
  assertSupabase();

  const { data, error } = await supabase
    .from('todos')
    .insert(mapTodoToRow(todo))
    .select('*')
    .single();

  throwIfError(error, 'TODO 생성 실패');
  return mapTodoFromRow(data);
}

export async function updateTodo(todoId, todo) {
  assertSupabase();

  const { data, error } = await supabase
    .from('todos')
    .update(mapTodoToRow(todo))
    .eq('id', todoId)
    .select('*')
    .single();

  throwIfError(error, 'TODO 수정 실패');
  return mapTodoFromRow(data);
}

export async function deleteTodoById(todoId) {
  assertSupabase();

  const { error } = await supabase.from('todos').delete().eq('id', todoId);
  throwIfError(error, 'TODO 삭제 실패');
}

export async function updateTodoOrder(todoId, status, order) {
  assertSupabase();

  const { error } = await supabase
    .from('todos')
    .update({ status, order_index: order })
    .eq('id', todoId);

  throwIfError(error, 'TODO 이동 실패');
}

export async function fetchMembers(projectId) {
  assertSupabase();

  const { data, error } = await supabase
    .from('project_members')
    .select('*')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });

  throwIfError(error, '팀원 목록을 불러오지 못했습니다');
  return (data ?? []).map(mapProjectMemberFromRow);
}

export async function createMember(member) {
  assertSupabase();

  const { data, error } = await supabase
    .from('project_members')
    .insert(member)
    .select('*')
    .single();

  throwIfError(error, '팀원 초대 실패');
  return mapProjectMemberFromRow(data);
}

export async function updateMember(memberId, role) {
  assertSupabase();

  const { data, error } = await supabase
    .from('project_members')
    .update({ role })
    .eq('id', memberId)
    .select('*')
    .single();

  throwIfError(error, '팀원 역할 변경 실패');
  return mapProjectMemberFromRow(data);
}

export async function deleteMember(memberId) {
  assertSupabase();

  const { error } = await supabase.from('project_members').delete().eq('id', memberId);
  throwIfError(error, '팀원 제거 실패');
}

export async function fetchTodoDetail(projectId, todoId) {
  assertSupabase();

  const [commentsResult, logsResult] = await Promise.all([
    supabase
      .from('todo_comments')
      .select('*')
      .eq('todo_id', todoId)
      .order('created_at', { ascending: false }),
    supabase
      .from('activity_logs')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(30),
  ]);

  throwIfError(commentsResult.error, '댓글을 불러오지 못했습니다');
  throwIfError(logsResult.error, '활동 로그를 불러오지 못했습니다');

  return {
    comments: commentsResult.data ?? [],
    activityLogs: logsResult.data ?? [],
  };
}

export async function createComment(todoId, content) {
  assertSupabase();

  const { data, error } = await supabase
    .from('todo_comments')
    .insert({
      todo_id: todoId,
      author_name: 'Guest',
      content,
    })
    .select('*')
    .single();

  throwIfError(error, '댓글 작성 실패');
  return data;
}

export async function createActivityLog({ projectId, todoId, action, metadata = {} }) {
  assertSupabase();

  const { data, error } = await supabase
    .from('activity_logs')
    .insert({
      project_id: projectId,
      todo_id: todoId,
      action,
      metadata,
    })
    .select('*')
    .single();

  throwIfError(error, '활동 로그 기록 실패');
  return data;
}
