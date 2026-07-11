const express = require("express")
const router = express.Router()
const moviesController = require("../controllers/moviesController")

router.get('/', moviesController.index);
router.get('/:id', moviesController.show);
router.post('/:id/reviews', moviesController.createReview);
router.put('/reviews/:reviewId', moviesController.updateReview);
router.delete('/reviews/:reviewId', moviesController.deleteReview);

module.exports = router