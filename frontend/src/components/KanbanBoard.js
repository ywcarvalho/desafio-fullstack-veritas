import React, { useState, useEffect, useCallback } from 'react';
import * as api from '../api';
import Task from './Task';

const COLUMNS = [
  { id: 'todo', title: 'A Fazer' },
  { id: 'in_progress', title: 'Em Progresso' },
  { id: 'done', title: 'Concluídas' },
];

function KanbanBoard() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para o formulário de nova tarefa
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Busca inicial das tarefas
  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const tasksData = await api.getTasks();
      // Garante que o frontend tenha uma lista vazia se a resposta for nula
      setTasks(tasksData || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Handler para Adicionar Tarefa
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert('O título é obrigatório.');
      return;
    }
    try {
      const newTask = await api.createTask({
        title: newTitle,
        description: newDescription,
        status: 'todo', // Status inicial padrão
      });
      setTasks([...tasks, newTask]);
      // Limpa o formulário
      setNewTitle('');
      setNewDescription('');
    } catch (err) {
      setError(`Falha ao adicionar: ${err.message}`);
    }
  };

  // Handler para Atualizar Tarefa (Título, Descrição ou Status)
  const handleUpdateTask = async (id, updatedData) => {
    try {
      const updatedTask = await api.updateTask(id, updatedData);
      setTasks(tasks.map((t) => (t.id === id ? updatedTask : t)));
    } catch (err) {
      setError(`Falha ao atualizar: ${err.message}`);
    }
  };

  // Handler para Excluir Tarefa
  const handleDeleteTask = async (id) => {
    // Confirmação simples (requisito de UI/UX)
    if (!window.confirm('Tem certeza que deseja excluir esta tarefa?')) {
      return;
    }
    try {
      await api.deleteTask(id);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (err)
 {
      setError(`Falha ao excluir: ${err.message}`);
    }
  };

  // Renderiza feedbacks visuais
  if (loading) return <div className="feedback">Carregando tarefas...</div>;
  if (error) return <div className="feedback error">Erro: {error}</div>;

  return (
    <div className="kanban-container">
      {/* Formulário para Adicionar Tarefa */}
      <form onSubmit={handleAddTask} className="add-task-form">
        <h3>Adicionar Nova Tarefa</h3>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Título da Tarefa"
          required
        />
        <textarea
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Descrição (opcional)"
        />
        <button type="submit">Adicionar</button>
      </form>

      {/* O Quadro Kanban */}
      <div className="kanban-board">
        {COLUMNS.map((column) => (
          <div key={column.id} className="kanban-column">
            <h2>{column.title}</h2>
            <div className="task-list">
              {tasks
                .filter((task) => task.status === column.id)
                .map((task) => (
                  <Task
                    key={task.id}
                    task={task}
                    onUpdate={handleUpdateTask}
                    onDelete={handleDeleteTask}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default KanbanBoard;