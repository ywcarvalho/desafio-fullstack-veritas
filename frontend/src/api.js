// URL base da nossa API Go
const BASE_URL = 'http://localhost:8080';

/**
 * Busca todas as tarefas da API
 * @returns {Promise<Array>} - Um array de tarefas
 */
export const getTasks = async () => {
  const response = await fetch(`${BASE_URL}/tasks`);
  if (!response.ok) {
    throw new Error('Falha ao buscar tarefas');
  }
  return response.json();
};

/**
 * Cria uma nova tarefa
 * @param {Object} taskData - Dados da tarefa (title, description)
 * @returns {Promise<Object>} - A tarefa criada
 */
export const createTask = async (taskData) => {
  const response = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(taskData),
  });
  if (!response.ok) {
    throw new Error('Falha ao criar tarefa');
  }
  return response.json();
};

/**
 * Atualiza uma tarefa existente (incluindo status)
 * @param {string} id - ID da tarefa
 * @param {Object} taskData - Dados atualizados (title, description, status)
 * @returns {Promise<Object>} - A tarefa atualizada
 */
export const updateTask = async (id, taskData) => {
  const response = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(taskData),
  });
  if (!response.ok) {
    throw new Error('Falha ao atualizar tarefa');
  }
  return response.json();
};

/**
 * Exclui uma tarefa
 * @param {string} id - ID da tarefa
 * @returns {Promise<void>}
 */
export const deleteTask = async (id) => {
  const response = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) {
    throw new Error('Falha ao excluir tarefa');
  }
};