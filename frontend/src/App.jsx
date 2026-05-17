import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {

  const BACKEND = import.meta.env.VITE_BACKEND_URL;

  const [candidate, setCandidate] = useState({
    name: "",
    email: "",
    skills: "",
    experience: "",
    bio: ""
  });

  const [job, setJob] = useState({
    requiredSkills: "",
    minExperience: ""
  });

  const [matched, setMatched] = useState([]);

  const [aiResult, setAiResult] = useState("");



  const addCandidate = async () => {

    await axios.post(`${BACKEND}/api/candidates`, {
      ...candidate,
      skills: candidate.skills.split(",")
    });

    alert("Candidate Added");

    setCandidate({
      name: "",
      email: "",
      skills: "",
      experience: "",
      bio: ""
    });
  };



  const matchCandidates = async () => {

    const res = await axios.post(`${BACKEND}/api/match`, {
      requiredSkills: job.requiredSkills.split(","),
      minExperience: Number(job.minExperience)
    });

    setMatched(res.data);
  };



  const aiShortlist = async () => {

    setAiResult("Loading AI Suggestions...");

    const res = await axios.post(`${BACKEND}/api/ai/shortlist`, {
      requiredSkills: job.requiredSkills.split(","),
      minExperience: Number(job.minExperience)
    });

    setAiResult(res.data.result);
  };



  return (

    <div className="app">

      <div className="container">

        <h1 className="title">
          AI Candidate Shortlisting System
        </h1>



        {/* ADD CANDIDATE */}

        <div className="card">

          <h2>Add Candidate</h2>

          <input
            type="text"
            placeholder="Name"
            value={candidate.name}
            onChange={(e) =>
              setCandidate({ ...candidate, name: e.target.value })
            }
          />

          <input
            type="email"
            placeholder="Email"
            value={candidate.email}
            onChange={(e) =>
              setCandidate({ ...candidate, email: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="Skills (comma separated)"
            value={candidate.skills}
            onChange={(e) =>
              setCandidate({ ...candidate, skills: e.target.value })
            }
          />

          <input
            type="number"
            placeholder="Experience"
            value={candidate.experience}
            onChange={(e) =>
              setCandidate({ ...candidate, experience: e.target.value })
            }
          />

          <textarea
            placeholder="Projects / Bio"
            value={candidate.bio}
            onChange={(e) =>
              setCandidate({ ...candidate, bio: e.target.value })
            }
          />

          <button onClick={addCandidate}>
            Add Candidate
          </button>

        </div>




        {/* JOB REQUIREMENTS */}

        <div className="card">

          <h2>Job Requirements</h2>

          <input
            type="text"
            placeholder="Required Skills"
            value={job.requiredSkills}
            onChange={(e) =>
              setJob({ ...job, requiredSkills: e.target.value })
            }
          />

          <input
            type="number"
            placeholder="Minimum Experience"
            value={job.minExperience}
            onChange={(e) =>
              setJob({ ...job, minExperience: e.target.value })
            }
          />

          <div className="button-group">

            <button onClick={matchCandidates}>
              Match Candidates
            </button>

            <button
              className="ai-btn"
              onClick={aiShortlist}
            >
              AI Shortlist
            </button>

          </div>

        </div>




        {/* MATCHED CANDIDATES */}

        <div className="card">

          <h2>Matched Candidates</h2>

          {
            matched.length === 0
              ?
              <p>No candidates matched yet.</p>
              :
              matched.map((c, index) => (

                <div
                  className="candidate-card"
                  key={index}
                >

                  <h3>{c.name}</h3>

                  <p>
                    <strong>Email:</strong> {c.email}
                  </p>

                  <p>
                    <strong>Skills:</strong> {c.skills.join(", ")}
                  </p>

                  <p>
                    <strong>Experience:</strong> {c.experience} years
                  </p>

                  <p>
                    <strong>Matched Skills:</strong> {c.matchedSkills.join(", ")}
                  </p>

                  <p className="score">
                    Match Score: {c.matchScore}%
                  </p>

                </div>
              ))
          }

        </div>




        {/* AI SECTION */}

        <div className="card">

          <h2>AI Recommendation</h2>

          <pre className="ai-result">
            {aiResult}
          </pre>

        </div>

      </div>

    </div>
  );
}

export default App;
