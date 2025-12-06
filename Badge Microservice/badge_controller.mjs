//File: badge_controller.mjs for Badge REST API
//Programmers: Wolfie Essink

import 'dotenv/config';
import express from 'express';
import asyncHandler from 'express-async-handler';
import cors from 'cors';
import {
    connectToDatabase,
    createBadge,
    getAllBadges,
    getBadgeByBadgeId,
    updateBadge,
    deleteBadgeById
} from './badge_model.mjs';

const ERROR_NOT_FOUND = { Error: "Not found" };
const ERROR_INVALID_REQ = { Error: "Invalid request" };
const PORT = process.env.PORT || 3002;
const app = express();

app.use(express.json());
app.use(cors());

//Server start + DB init
app.listen(PORT, async () => {
    try {
        await connectToDatabase();
        console.log(`Badge API listening on port ${PORT}...`);

        // initialize database if empty
        const existingBadges = await getAllBadges();
        if (existingBadges.length === 0) {
            await createBadge(1, "Level 1 Complete", false);
            await createBadge(2, "Level 1 Complete Under 0:15", false);
            await createBadge(3, "Level 1 Complete With 3/3 Health", false);
            await createBadge(4, "Level 2 Complete", false);
            await createBadge(5, "Level 2 Complete Under 1:30", false);
            await createBadge(6, "Level 2 Complete With 3/3 Health", false);
            await createBadge(7, "Level 3 Complete", false);
            await createBadge(8, "Level 3 Complete Under 3:00", false);
            await createBadge(9, "Level 3 Complete With 3/3 Health", false);
            await createBadge(10, "Complete All Levels", false);
            await createBadge(11, "Complete All Level Time Challenges", false);
            await createBadge(12, "Complete All Level Health Challenges", false);
            console.log("Initialized badge database with default badges");
        }
    } catch (err) {
        console.error("Failed to start Badge API:", err);
    }
});

//GET all badges
app.get('/api/badges', asyncHandler(async (req, res) => {
    const badges = await getAllBadges();
    res.status(200).json(badges);
}));

//GET badge by badgeId
app.get('/api/badges/:badgeId', asyncHandler(async (req, res) => {
    const badge = await getBadgeByBadgeId(parseInt(req.params.badgeId));
    if (badge === null) {
        res.status(404).json(ERROR_NOT_FOUND);
    } else {
        res.status(200).json(badge);
    }
}));

//POST new badge
app.post('/api/badges', asyncHandler(async (req, res) => {
    const { badgeId, name, unlocked } = req.body;

    if (typeof badgeId !== 'number' || typeof name !== 'string' || typeof unlocked !== 'boolean') {
        res.status(400).json(ERROR_INVALID_REQ);
        return;
    }

    const result = await createBadge(badgeId, name, unlocked);
    res.status(201).json(result);
}));

//PUT update badge unlocked status
app.put('/api/badges/:badgeId', asyncHandler(async (req, res) => {
    const badgeId = parseInt(req.params.badgeId);
    const badge = await getBadgeByBadgeId(badgeId);

    if (badge === null) {
        res.status(404).json(ERROR_NOT_FOUND);
        return;
    }

    const { unlocked } = req.body;
    if (typeof unlocked !== 'boolean') {
        res.status(400).json(ERROR_INVALID_REQ);
        return;
    }

    const updatedBadge = await updateBadge(badge._id, { unlocked });
    res.status(200).json(updatedBadge);
}));

//DELETE badge
app.delete('/api/badges/:badgeId', asyncHandler(async (req, res) => {
    const badgeId = parseInt(req.params.badgeId);
    const badge = await getBadgeByBadgeId(badgeId);

    if (badge === null) {
        res.status(404).json(ERROR_NOT_FOUND);
        return;
    }

    await deleteBadgeById(badge._id);
    res.status(204).end();
}));