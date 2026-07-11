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

module.exports = { index, show}
