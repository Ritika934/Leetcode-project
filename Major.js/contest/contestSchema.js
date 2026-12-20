const mongoose = require("mongoose");
const { Schema } = mongoose;
require("../UserSchema");
require("../Problem.js/problemSchema");

// World Grand Contest Schema
const worldContestSchema = new Schema({
    title: {
        type: String,
        required: true,
        default: "ApexCode World Grand Prix"
    },
    eventDate: {
        type: String, // e.g., "2026-11-21 (Saturday)"
        required: true
    },
    durationMinutes: {
        type: Number,
        default: 90 // 1.5 hours
    },
    questions: [
        {
            problem: {
                type: Schema.Types.ObjectId,
                ref: "Problem",
                required: true
            },
            points: {
                type: Number,
                required: true // 2 for easy, 3 for medium, 5 for hard
            },
            difficulty: {
                type: String,
                enum: ["easy", "medium", "hard"]
            }
        }
    ],
    totalPoints: {
        type: Number,
        default: 13 // 2 + 3 + 3 + 5
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// User World Contest Submission / Participation
const worldParticipationSchema = new Schema({
    contestId: {
        type: Schema.Types.ObjectId,
        ref: "WorldContest",
        required: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    startedAt: {
        type: Date,
        default: Date.now
    },
    submittedAt: {
        type: Date
    },
    answers: [
        {
            problemId: {
                type: Schema.Types.ObjectId,
                ref: "Problem"
            },
            code: String,
            language: String,
            status: {
                type: String,
                enum: ["pending", "accepted", "wrong", "error"],
                default: "pending"
            },
            pointsEarned: {
                type: Number,
                default: 0
            },
            passedTestCases: {
                type: Number,
                default: 0
            },
            totalTestCases: {
                type: Number,
                default: 0
            }
        }
    ],
    totalScore: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number, // Rating out of 5
        default: 0
    },
    isCompleted: {
        type: Boolean,
        default: false
    }
});

// 1v1 Duel Room Schema
const duelRoomSchema = new Schema({
    roomId: {
        type: String,
        required: true,
        unique: true
    },
    hostUser: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    guestUser: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    questions: [
        {
            type: Schema.Types.ObjectId,
            ref: "Problem"
        }
    ],
    durationMinutes: {
        type: Number,
        default: 30
    },
    status: {
        type: String,
        enum: ["waiting", "active", "completed"],
        default: "waiting"
    },
    startedAt: {
        type: Date,
        default: null
    },
    reactions: [
        {
            senderName: String,
            text: String,
            emoji: String,
            createdAt: { type: Date, default: Date.now }
        }
    ],
    submissions: [
        {
            userId: {
                type: Schema.Types.ObjectId,
                ref: "User"
            },
            problemId: {
                type: Schema.Types.ObjectId,
                ref: "Problem"
            },
            code: String,
            language: String,
            status: String,
            pointsEarned: {
                type: Number,
                default: 0
            },
            submittedAt: {
                type: Date,
                default: Date.now
            }
        }
    ],
    results: [
        {
            userId: {
                type: Schema.Types.ObjectId,
                ref: "User"
            },
            score: {
                type: Number,
                default: 0
            },
            completedAt: Date
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const WorldContest = mongoose.model("WorldContest", worldContestSchema);
const WorldParticipation = mongoose.model("WorldParticipation", worldParticipationSchema);
const DuelRoom = mongoose.model("DuelRoom", duelRoomSchema);

module.exports = { WorldContest, WorldParticipation, DuelRoom };
