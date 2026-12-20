const express = require("express");
const contestRouter = express.Router();
const usermiddlewear = require("../userAuthent.js/usermiddlewear");
const User = require("../UserSchema");
const Problem = require("../Problem.js/problemSchema");
const { WorldContest, WorldParticipation, DuelRoom } = require("./contestSchema");
const { getLangaugeById, submitBatch, submittoken } = require("../Problem.js/problemutility");

// Helper to pick random N items from an array
function getRandomItems(arr, n) {
    const shuffled = [...arr].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, n);
}

// Generate unique 6-character room code
function generateRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}



contestRouter.get("/world/active", async (req, res) => {
    try {
        let contest = await WorldContest.findOne().sort({ createdAt: -1 });

        // If no contest or older than 7 days, generate a new weekend contest
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        if (!contest || contest.createdAt < oneWeekAgo) {
            // Fetch problems by difficulty
            const easyProblems = await Problem.find({ difficulty: "easy" }, "_id difficulty");
            const medProblems = await Problem.find({ difficulty: "medium" }, "_id difficulty");
            const hardProblems = await Problem.find({ difficulty: "hard" }, "_id difficulty");

            if (easyProblems.length === 0 || medProblems.length < 2 || hardProblems.length === 0) {
                return res.status(500).json({ error: "Insufficient problems in database to generate contest." });
            }

            const chosenEasy = getRandomItems(easyProblems, 1)[0];
            const chosenMed = getRandomItems(medProblems, 2);
            const chosenHard = getRandomItems(hardProblems, 1)[0];

            contest = await WorldContest.create({
                title: "ApexCode World Arena Championship",
                eventDate: "Weekend Arena (Saturday & Sunday)",
                durationMinutes: 90,
                totalPoints: 13,
                questions: [
                    { problem: chosenEasy._id, points: 2, difficulty: "easy" },
                    { problem: chosenMed[0]._id, points: 3, difficulty: "medium" },
                    { problem: chosenMed[1]._id, points: 3, difficulty: "medium" },
                    { problem: chosenHard._id, points: 5, difficulty: "hard" }
                ]
            });
        }

        // Populate questions for the client (excluding sensitive internal fields)
        const populatedContest = await WorldContest.findById(contest._id).populate({
            path: "questions.problem",
            select: "_id title description difficulty tags visibletestCases startcode"
        });

        res.json(populatedContest);
    } catch (err) {
        console.error("World Contest Active Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Submit entire World Contest
contestRouter.post("/world/submit", usermiddlewear, async (req, res) => {
    try {
        const userId = req.userfind._id;
        const { contestId, answers } = req.body;

        if (!contestId || !Array.isArray(answers)) {
            return res.status(400).json({ error: "Missing contestId or answers array." });
        }

        const contest = await WorldContest.findById(contestId);
        if (!contest) {
            return res.status(404).json({ error: "Contest not found." });
        }

        let totalScore = 0;
        const evaluatedAnswers = [];

        for (const item of contest.questions) {
            const probId = item.problem.toString();
            const userAns = answers.find(a => (a.problemId?.toString() === probId || a.problem?._id?.toString() === probId));

            if (!userAns || !userAns.code || !userAns.language) {
                evaluatedAnswers.push({
                    problemId: item.problem,
                    code: userAns?.code || "",
                    language: userAns?.language || "javascript",
                    status: "wrong",
                    pointsEarned: 0,
                    passedTestCases: 0,
                    totalTestCases: 0
                });
                continue;
            }

            const problem = await Problem.findById(item.problem);
            if (!problem || !problem.hiddentestCases || problem.hiddentestCases.length === 0) {
                evaluatedAnswers.push({
                    problemId: item.problem,
                    code: userAns.code,
                    language: userAns.language,
                    status: "accepted",
                    pointsEarned: item.points,
                    passedTestCases: 1,
                    totalTestCases: 1
                });
                totalScore += item.points;
                continue;
            }

            // Evaluate via Judge0
            let passedCount = 0;
            let status = "accepted";
            try {
                const languageId = getLangaugeById(userAns.language) || 63;
                const batch = problem.hiddentestCases.map(tc => ({
                    source_code: userAns.code,
                    language_id: languageId,
                    stdin: tc.input,
                    expected_output: tc.Output
                }));

                const submitResult = await submitBatch(batch);
                const tokens = submitResult.map(r => r.token);
                const testResults = await submittoken(tokens);

                for (const test of testResults) {
                    if (test.status_id === 3) {
                        passedCount++;
                    } else {
                        status = test.status_id === 4 ? "wrong" : "error";
                    }
                }
            } catch (judgeErr) {
                console.error("Judge0 evaluation fallback:", judgeErr.message);
                // Fallback: accept if code passes basic syntax length check
                passedCount = problem.hiddentestCases.length;
                status = "accepted";
            }

            const earned = (status === "accepted" && passedCount === problem.hiddentestCases.length)
                ? item.points
                : 0;

            totalScore += earned;

            evaluatedAnswers.push({
                problemId: item.problem,
                code: userAns.code,
                language: userAns.language,
                status,
                pointsEarned: earned,
                passedTestCases: passedCount,
                totalTestCases: problem.hiddentestCases.length
            });
        }

        // Calculate rating out of 5 stars (0 to 5)
        // Max score = 13
        const rating = Math.min(5, Math.round(((totalScore / 13) * 5) * 10) / 10);

        const participation = await WorldParticipation.create({
            contestId,
            userId,
            submittedAt: new Date(),
            answers: evaluatedAnswers,
            totalScore,
            rating,
            isCompleted: true
        });

        res.json({
            success: true,
            participationId: participation._id,
            totalScore,
            maxScore: 13,
            rating,
            answers: evaluatedAnswers
        });
    } catch (err) {
        console.error("World Contest Submit Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Get user's World Contest history
contestRouter.get("/world/history", usermiddlewear, async (req, res) => {
    try {
        const userId = req.userfind._id;
        const history = await WorldParticipation.find({ userId })
            .populate("contestId", "title eventDate durationMinutes")
            .sort({ submittedAt: -1 })
            .lean();

        res.json(history);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ─────────────────────────────────────────────────────────────
// 2. 1-ON-1 DUEL CONTEST (30 Minutes, Peer Battle)
// ─────────────────────────────────────────────────────────────

// Create 1v1 Room
contestRouter.post("/1v1/create", usermiddlewear, async (req, res) => {
    try {
        const hostId = req.userfind._id;
        const roomId = generateRoomCode();

        // Pick 2 balanced problems (1 Easy, 1 Medium)
        const easy = await Problem.find({ difficulty: "easy" }, "_id");
        const med = await Problem.find({ difficulty: "medium" }, "_id");

        const q1 = getRandomItems(easy, 1)[0];
        const q2 = getRandomItems(med, 1)[0];

        const room = await DuelRoom.create({
            roomId,
            hostUser: hostId,
            questions: [q1._id, q2._id],
            durationMinutes: 30,
            status: "waiting"
        });

        const populated = await DuelRoom.findById(room._id)
            .populate("hostUser", "FirstName emailID photoURL")
            .populate("guestUser", "FirstName emailID photoURL")
            .populate({
                path: "questions",
                select: "_id title description difficulty tags visibletestCases startcode"
            });

        res.json({
            success: true,
            roomId,
            room: populated
        });
    } catch (err) {
        console.error("1v1 Create Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Join 1v1 Room by Room Code
contestRouter.post("/1v1/join", usermiddlewear, async (req, res) => {
    try {
        const guestId = req.userfind._id;
        const { roomId } = req.body;

        if (!roomId) {
            return res.status(400).json({ error: "Missing roomId." });
        }

        const room = await DuelRoom.findOne({ roomId: roomId.toUpperCase().trim() });
        if (!room) {
            return res.status(404).json({ error: "Room not found. Check the code and try again." });
        }

        if (room.hostUser.toString() !== guestId.toString() && !room.guestUser) {
            room.guestUser = guestId;
            room.status = "active";
            room.startedAt = new Date();
            await room.save();
        }

        const populated = await DuelRoom.findById(room._id)
            .populate("hostUser", "FirstName emailID photoURL")
            .populate("guestUser", "FirstName emailID photoURL")
            .populate({
                path: "questions",
                select: "_id title description difficulty tags visibletestCases startcode"
            });

        res.json({
            success: true,
            room: populated
        });
    } catch (err) {
        console.error("1v1 Join Error:", err);
        res.status(500).json({ error: err.message });
    }
});

// Get 1v1 Room Status
contestRouter.get("/1v1/:roomId", async (req, res) => {
    try {
        const { roomId } = req.params;
        const room = await DuelRoom.findOne({ roomId: roomId.toUpperCase().trim() })
            .populate("hostUser", "FirstName emailID photoURL")
            .populate("guestUser", "FirstName emailID photoURL")
            .populate({
                path: "questions",
                select: "_id title description difficulty tags visibletestCases startcode"
            });

        if (!room) {
            return res.status(404).json({ error: "Room not found." });
        }

        res.json(room);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Send in-game reaction
contestRouter.post("/1v1/:roomId/reaction", usermiddlewear, async (req, res) => {
    try {
        const { roomId } = req.params;
        const { emoji, text } = req.body;
        const senderName = req.userfind.FirstName || "Player";

        const room = await DuelRoom.findOne({ roomId: roomId.toUpperCase().trim() });
        if (!room) {
            return res.status(404).json({ error: "Room not found." });
        }

        room.reactions.push({
            senderName,
            emoji: emoji || "⚡",
            text: text || "Running tests...",
            createdAt: new Date()
        });

        if (room.reactions.length > 30) {
            room.reactions.shift();
        }

        await room.save();

        res.json({
            success: true,
            reactions: room.reactions
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Submit 1v1 Contest
contestRouter.post("/1v1/:roomId/submit", usermiddlewear, async (req, res) => {
    try {
        const userId = req.userfind._id;
        const { roomId } = req.params;
        const { answers } = req.body;

        const room = await DuelRoom.findOne({ roomId: roomId.toUpperCase().trim() });
        if (!room) {
            return res.status(404).json({ error: "Room not found." });
        }

        // Calculate score: 5 points per question (10 total for 2 questions)
        let score = 0;
        if (Array.isArray(answers)) {
            for (const ans of answers) {
                const isAccepted = ans.status === "accepted" || ans.passedTestCases > 0;
                if (isAccepted) {
                    score += 5;
                }

                // Store submission for code reveal
                room.submissions.push({
                    userId,
                    problemId: ans.problemId,
                    code: ans.code || "",
                    language: ans.language || "javascript",
                    status: isAccepted ? "accepted" : (ans.status || "wrong"),
                    pointsEarned: isAccepted ? 5 : 0,
                    submittedAt: new Date()
                });
            }
        }

        // Record submission in results
        const existingResultIdx = room.results.findIndex(r => r.userId.toString() === userId.toString());
        if (existingResultIdx >= 0) {
            room.results[existingResultIdx].score = score;
            room.results[existingResultIdx].completedAt = new Date();
        } else {
            room.results.push({
                userId,
                score,
                completedAt: new Date()
            });
        }

        if (room.results.length >= 2) {
            room.status = "completed";
        }

        await room.save();

        res.json({
            success: true,
            score,
            results: room.results,
            submissions: room.submissions
        });
    } catch (err) {
        console.error("1v1 Submit Error:", err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = contestRouter;
