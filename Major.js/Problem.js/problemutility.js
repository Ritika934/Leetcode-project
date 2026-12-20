const axios = require("axios");
const judge0Url = (process.env.JUDGE0_URL || "https://ce.judge0.com").replace(/\/$/, "");

const encodeBase64 = (val) => {
    if (val === undefined || val === null) return "";
    return Buffer.from(String(val), "utf8").toString("base64");
};

const decodeBase64 = (val) => {
    if (val === undefined || val === null) return null;
    try {
        return Buffer.from(String(val), "base64").toString("utf8");
    } catch {
        return String(val);
    }
};

const getLangaugeById = (lang) => {
    if (!lang) return 63;
    const l = lang.toLowerCase().trim();
    const language = {
        "c++": 54,
        "cpp": 54,
        "java": 62,
        "javascript": 63,
        "js": 63,
        "python": 71,
        "python3": 71,
        "py": 71,
        "typescript": 74,
        "ts": 74,
        "c": 50,
        "rust": 73,
        "go": 60,
    };
    return language[l] || 63;
};

const submitBatch = async (submissions) => {
    const encodedSubmissions = submissions.map((s) => ({
        source_code: encodeBase64(s.source_code),
        language_id: s.language_id,
        stdin: encodeBase64(s.stdin),
        expected_output: encodeBase64(s.expected_output),
    }));

    const options = {
        method: 'POST',
        url: `${judge0Url}/submissions/batch`,
        params: {
            base64_encoded: 'true'
        },
        timeout: 20000,
        headers: {
            'Content-Type': 'application/json'
        },
        data: {
            submissions: encodedSubmissions
        }
    };

    let lastErr;
    for (let retry = 0; retry < 3; retry++) {
        try {
            const response = await axios.request(options);
            return response.data;
        } catch (error) {
            lastErr = error;
            console.error(`Error submitting batch to Judge0 (attempt ${retry + 1}):`, error.response?.data || error.message);
            if (retry < 2) await waiting(800 * (retry + 1));
        }
    }
    throw new Error(lastErr?.response?.data?.error || lastErr?.message || "Failed to submit batch to Judge0.");
};

const waiting = (timer) => {
    return new Promise(resolve => setTimeout(resolve, timer));
};

const submittoken = async (resultoken) => {
    if (!Array.isArray(resultoken) || resultoken.length === 0) {
        throw new Error("No submission tokens received from Judge0.");
    }

    const options = {
        method: 'GET',
        url: `${judge0Url}/submissions/batch`,
        params: {
            tokens: resultoken.join(","),
            base64_encoded: 'true',
            fields: 'token,status_id,status,stdout,stderr,compile_output,message,time,memory,stdin,expected_output'
        },
        timeout: 20000,
        headers: { 'Content-Type': 'application/json' }
    };

    let consecutiveErrors = 0;
    for (let attempt = 0; attempt < 30; attempt += 1) {
        try {
            const response = await axios.request(options);
            const submissions = response.data?.submissions;

            if (!submissions || !Array.isArray(submissions)) {
                console.error("Unexpected response structure from Judge0 GET tokens:", response.data);
                consecutiveErrors++;
                if (consecutiveErrors >= 3) {
                    throw new Error("Invalid Judge0 response for token status check.");
                }
                await waiting(1200);
                continue;
            }

            consecutiveErrors = 0;
            const areAllResultsObtained = submissions.every((r) => r && r.status_id > 2);

            if (areAllResultsObtained) {
                return submissions.map((s) => ({
                    ...s,
                    stdout: decodeBase64(s.stdout),
                    stderr: decodeBase64(s.stderr),
                    compile_output: decodeBase64(s.compile_output),
                    message: decodeBase64(s.message),
                    stdin: decodeBase64(s.stdin),
                    expected_output: decodeBase64(s.expected_output),
                }));
            }

            await waiting(1000);
        } catch (error) {
            consecutiveErrors++;
            console.error(`Error fetching submission tokens from Judge0 (attempt ${attempt + 1}):`, error.response?.data || error.message);
            if (consecutiveErrors >= 4) {
                throw new Error(error.response?.data?.error || "Failed to retrieve submission results from Judge0.");
            }
            await waiting(1200 * consecutiveErrors);
        }
    }

    throw new Error("Judge0 timed out while executing the submission.");
};

module.exports = { getLangaugeById, submitBatch, submittoken };
