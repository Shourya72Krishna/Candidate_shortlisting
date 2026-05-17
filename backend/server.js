const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const axios = require("axios");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const CandidateSchema = new mongoose.Schema({
    name: String,
    email: String,
    skills: [String],
    experience: Number,
    bio: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Candidate = mongoose.model("Candidate", CandidateSchema);


// ADD CANDIDATE
app.post("/api/candidates", async (req, res) => {
    try {
        const candidate = new Candidate(req.body);
        await candidate.save();
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// GET ALL CANDIDATES
app.get("/api/candidates", async (req, res) => {
    try {
        const candidates = await Candidate.find();
        res.json(candidates);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// BASIC MATCHING
app.post("/api/match", async (req, res) => {
    try {

        const { requiredSkills, minExperience } = req.body;

        const candidates = await Candidate.find();

        const ranked = candidates.map(candidate => {

            const matchedSkills = candidate.skills.filter(skill =>
                requiredSkills.includes(skill)
            );

            const skillScore =
                matchedSkills.length / requiredSkills.length;

            const expScore =
                candidate.experience >= minExperience ? 1 : 0;

            const totalScore = ((skillScore * 0.8) + (expScore * 0.2)) * 100;

            return {
                ...candidate._doc,
                matchedSkills,
                matchScore: totalScore.toFixed(2)
            };

        }).sort((a, b) => b.matchScore - a.matchScore);

        res.json(ranked);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});




// AI SHORTLISTING
app.post("/api/ai/shortlist", async (req, res) => {

    try {

        const { requiredSkills, minExperience } = req.body;

        const candidates = await Candidate.find();

        const prompt = `
Job requires:
Skills: ${requiredSkills.join(", ")}
Minimum Experience: ${minExperience} years

Candidates:
${candidates.map((c, i) => `
${i + 1}.
Name: ${c.name}
Skills: ${c.skills.join(", ")}
Experience: ${c.experience}
Bio: ${c.bio}
`).join("\n")}

Rank the candidates and explain why each candidate is suitable.
`;

        const response = await axios.post(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                model: "openai/gpt-5.2",
                messages: [
                    {
                        role: "user",
                        content: prompt
                    }
                ]
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                }
            }
        );

        res.json({
            result: response.data.choices[0].message.content
        });

    } catch (error) {

        console.log(error.response?.data || error.message);

        res.status(500).json({
            error: error.message
        });
    }
});



app.get("/", (req, res) => {
    res.send("Backend Running");
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});