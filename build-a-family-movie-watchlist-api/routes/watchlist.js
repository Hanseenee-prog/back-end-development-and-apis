import express from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeModification } from "../middleware/authorize.js";
import { addMovie, getWatchlist, updateMovie, deleteMovie } from "../utils/db.js";

const router = express.Router();

router.get("/:userId", authenticate, (req, res) => {
    try {
        const { userId } = req.params;

        const userWatchlist = getWatchlist(userId);

        return res.status(200).json({ 
            "watchlist": userWatchlist, 
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
})

router.post("/:userId/movies", authenticate, authorizeModification, (req, res) => {
    try {
        const { userId } = req.params;
        const movieData = req.body;

        if (!movieData || Object.keys(movieData).length === 0) {
            return res.status(400).json({ error: "Movie data is required." });
        }

        const addedMovie = addMovie(Number(userId), movieData);

        return res.status(201).json({ 
            addedMovie,
            "message": "Movie added.", 
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
})

router.put("/:userId/movies/:movieId", authenticate, authorizeModification, (req, res) => {
    try {
        const { userId, movieId } = req.params;
        const updates = req.body;

        if (!updates || Object.keys(updates).length === 0) {
            return res.status(403).json({ error: "Movie data is required." });
        }

        const updatedMovie = updateMovie(Number(userId), movieId, updates);

        if (!updatedMovie) {
            return res.status(404).json({ error: "Movie not found." });
        }

        return res.status(200).json(updatedMovie);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

router.delete("/:userId/movies/:movieId", authenticate, authorizeModification, (req, res) => {
    try {
        const { userId, movieId } = req.params;

        const result = deleteMovie(Number(userId), movieId);

        if (!result) {
            return res.status(404).json({ error: "Movie not found." });
        }

        return res.status(200).json({ 
            message: "Movie deleted.", 
        });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
})

export default router;