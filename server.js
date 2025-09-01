const express = require('express');
const pool = require('./db'); // notre connexion PostgreSQL

const app = express();
app.use(express.json());

// CREATE : ajouter une tâche
app.post('/tasks', async (req, res) => {
  const { title, completed = false } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO tasks (title, completed) VALUES ($1, $2) RETURNING *',
      [title, completed]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// READ : lister toutes les tâches
app.get('/tasks', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE : mettre à jour une tâche
app.put('/tasks/:id', async (req, res) => {
  const { title, completed } = req.body;
  try {
    const result = await pool.query(
      'UPDATE tasks SET title = COALESCE($1, title), completed = COALESCE($2, completed) WHERE id = $3 RETURNING *',
      [title ?? null, completed ?? null, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Tâche non trouvée' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE : supprimer une tâche
app.delete('/tasks/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Tâche non trouvée' });
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lancer le serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API PostgreSQL sur http://localhost:${PORT}`));
