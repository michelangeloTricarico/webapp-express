const connection = require('../database/connection')
 

function index(req, res) {
    const sql = 'SELECT * FROM movies';
    connection.query(sql, (err, results) => {
      if (err) return res.status(500).json({ error: 'Database query failed' });
      results.map((movie) => {movie.image = `http://localhost:3000/imgs/${movie.image}`})
      res.json(results);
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
      res.json({ ...movie, reviews });
    });
  });
}

module.exports = { index, show}
