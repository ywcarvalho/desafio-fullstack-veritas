import React, { useState } from 'react';

// Status possíveis e seus nomes amigáveis
const STATUS_MAP = {
  todo: 'A Fazer',
  in_progress: 'Em Progresso',
  done: 'Concluídas',
};

// Movimentos possíveis
const STATUS_FLOW = {
  todo: { next: 'in_progress', prev: null },
  in_progress: { next: 'done', prev: 'todo' },
  done: { next: null, prev: 'in_progress' },
};

function Task({ task, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);

  const handleSave = () => {
    // Chama a função onUpdate passando os novos dados
    onUpdate(task.id, {
      ...task, // Mantém status e id
      title: editTitle,
      description: editDescription,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    // Restaura os valores originais
    setEditTitle(task.title);
    setEditDescription(task.description);
    setIsEditing(false);
  };

  const move = (newStatus) => {
    if (newStatus) {
      onUpdate(task.id, { ...task, status: newStatus });
    }
  };

  const { prev, next } = STATUS_FLOW[task.status] || {};

  // Renderização do modo de Edição
  if (isEditing) {
    return (
      <div className="task task-editing">
        <input
          type="text"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          placeholder="Título"
        />
        <textarea
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          placeholder="Descrição (opcional)"
        />
        <div className="task-actions">
          <button onClick={handleSave} className="task-btn-save">
            Salvar
          </button>
          <button onClick={handleCancel} className="task-btn-cancel">
            Cancelar
          </button>
        </div>
      </div>
    );
  }

  // Renderização do modo de Visualização
  return (
    <div className="task">
      <h3>{task.title}</h3>
      <p>{task.description || 'Sem descrição'}</p>
      <div className="task-status">Status: {STATUS_MAP[task.status]}</div>

      <div className="task-actions">
        {/* Botões de Movimentação */}
        {prev && (
          <button onClick={() => move(prev)} title={`Mover para ${STATUS_MAP[prev]}`}>
            &larr;
          </button>
        )}
        {next && (
          <button onClick={() => move(next)} title={`Mover para ${STATUS_MAP[next]}`}>
            &rarr;
          </button>
        )}

        {/* Botões de Ação */}
        <button onClick={() => setIsEditing(true)} className="task-btn-edit">
          Editar
        </button>
        <button onClick={() => onDelete(task.id)} className="task-btn-delete">
          Excluir
        </button>
      </div>
    </div>
  );
}

export default Task;