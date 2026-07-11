const connection = require('../database/connection')
 

function index(req, res) {
  const sql = 'SELECT * FROM movies';

  connection.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });

    const moviePromises = results.map((movie) => {
      return new Promise((resolve, reject) => {
        const reviewSql = 'SELECT * FROM reviews WHERE reviews.movie_id = ?';

        connection.query(reviewSql, [movie.id], (reviewErr, reviews) => {
          if (reviewErr) return reject(reviewErr);

          const totalVotes = reviews.reduce((sum, review) => sum + Number(review.vote || 0), 0);
          const vote = reviews.length ? Number((totalVotes / reviews.length).toFixed(1)) : 0;

          movie.image = `http://localhost:3000/imgs/${movie.image}`;
          resolve({ ...movie, vote, reviews });
        });
      });
    });

    Promise.all(moviePromises)
      .then((moviesWithVotes) => res.json(moviesWithVotes))
      .catch(() => res.status(500).json({ error: 'Database query failed' }));
  });
}
 
function show(req, res) {
  const id = req.params.id;
  const movieSql = 'SELECT * FROM movies WHERE id = ?';
  const reviewSql = `
    SELECT *
    FROM reviews
    WHERE reviews.movie_id = ?
  `;

  connection.query(movieSql, [id], (err, movieResults) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    if (movieResults.length === 0) return res.status(404).json({ error: 'Post not found' });

    const movie = movieResults[0];
    movie.image = `http://localhost:3000/imgs/${movie.image}`;

    connection.query(reviewSql, [id], (err, reviews) => {
      if (err) return res.status(500).json({ error: 'Database query failed' });

      const totalVotes = reviews.reduce((sum, review) => sum + Number(review.vote || 0), 0);
      const vote = reviews.length ? Number((totalVotes / reviews.length).toFixed(1)) : 0;

      res.json({ ...movie, vote, reviews });
    });
  });
}
 
function createReview(req, res) {
  const movieId = req.params.id;
  const { name, vote, text, created_at } = req.body;

  if (!name || !text || !vote || !created_at) {
    return res.status(400).json({ error: 'name, vote, text and created_at are required' });
  }

  const sql = 'INSERT INTO reviews (movie_id, name, vote, text, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)';
  const updatedAt = created_at;

  connection.query(sql, [movieId, name, vote, text, created_at, updatedAt], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    res.status(201).json({ id: result.insertId, movie_id: Number(movieId), name, vote, text, created_at, updated_at: updatedAt });
  });
}

function updateReview(req, res) {
  const reviewId = req.params.reviewId;
  const { vote, text, updated_at } = req.body;

  if (!vote || !text || !updated_at) {
    return res.status(400).json({ error: 'vote, text and updated_at are required' });
  }

  const sql = 'UPDATE reviews SET vote = ?, text = ?, updated_at = ? WHERE id = ?';

  connection.query(sql, [vote, text, updated_at, reviewId], (err) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });

    res.json({ id: Number(reviewId), vote, text, updated_at });
  });
}

function deleteReview(req, res) {
  const reviewId = req.params.reviewId;
  const sql = 'DELETE FROM reviews WHERE id = ?';

  connection.query(sql, [reviewId], (err, result) => {
    if (err) return res.status(500).json({ error: 'Database query failed' });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Review not found' });

    res.status(204).send();
  });
}

module.exports = { index, show, createReview, updateReview, deleteReview }
