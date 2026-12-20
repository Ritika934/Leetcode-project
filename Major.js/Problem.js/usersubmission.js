const usermiddlewear = require("../userAuthent.js/usermiddlewear");
const Problem = require("./problemSchema");
const { getLangaugeById, submitBatch, submittoken } = require("./problemutility");
const submission = require("./submissionSchema");
const User = require("../UserSchema");
const Streak = require("../streak/streak");

const formatTestError = (test) => {
    const rawMsg = test.compile_output || test.stderr || test.message || test.status?.description || "Execution Error";
    if (test.status_id === 11 || /Exited with error status/i.test(rawMsg)) {
        return `${rawMsg}\nTip: main() exited with a non-zero status code. Print your result to stdout (e.g. cout << ans; / System.out.println(ans); / console.log(ans)) and end main() with 'return 0;'.`;
    }
    return rawMsg;
};

const submitCode = async (req, res) => {
    try {
        const userId = req.userfind._id;
        const problemId = req.params.id;
        const { code, language } = req.body;

        if (!language || !code || !problemId || !userId) {
            return res.status(400).send("Some field is missing");
        }

        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).json({ Error: "Problem not found" });
        }

        const testCasesToRun = (problem.hiddentestCases && problem.hiddentestCases.length > 0)
            ? problem.hiddentestCases
            : (problem.visibletestCases || []);

        if (testCasesToRun.length === 0) {
            return res.status(400).json({ Error: "No test cases configured for this problem." });
        }

        const submittedresult = new submission({
            userId,
            problemId,
            code,
            language: language.toLowerCase().trim(),
            status: "pending",
            testcasestotal: testCasesToRun.length
        });

        const languageId = getLangaugeById(language);

        const submissions = testCasesToRun.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: (testcase.input !== undefined ? testcase.input : testcase.stdin)?.toString() || "",
            expected_output: (testcase.Output !== undefined ? testcase.Output : testcase.output)?.toString()?.trim() || ""
        }));

        const submitResult = await submitBatch(submissions);
        const resulttoken = submitResult.map((value) => value.token);
        const testresult = await submittoken(resulttoken);

        let testcasesPassed = 0;
        let runtime = 0;
        let status = "accepted";
        let errormessage = null;
        let memory = 0;

        for (const test of testresult) {
            const timeVal = parseFloat(test.time);
            if (!isNaN(timeVal)) runtime += timeVal;
            if (test.memory && !isNaN(test.memory)) memory = Math.max(memory, test.memory);

            if (test.status_id === 3) {
                testcasesPassed += 1;
            } else if (test.status_id === 4) {
                if (status === "accepted") status = "wrong";
                if (!errormessage) {
                    errormessage = test.stderr || test.compile_output || "Wrong Answer";
                }
            } else {
                status = "error";
                if (!errormessage) {
                    errormessage = formatTestError(test);
                }
            }
        }

        if (testcasesPassed !== testCasesToRun.length && status === "accepted") {
            status = "wrong";
        }

        submittedresult.status = status;
        submittedresult.testcasesPassed = testcasesPassed;
        submittedresult.Error_Message = errormessage || "";
        submittedresult.runtime = parseFloat(runtime.toFixed(3));
        submittedresult.memory = memory;

        try {
            await submittedresult.save();
        } catch (saveErr) {
            console.error("Error saving submission:", saveErr);
        }

        if (status === "accepted") {
            try {
                if (!req.userfind.problemSolved.some(id => id.toString() === problemId.toString())) {
                    req.userfind.problemSolved.push(problemId);
                    await req.userfind.save();
                }
            } catch (pErr) {
                console.error("Error updating user problemSolved:", pErr);
            }

            try {
                await Streak(req.userfind._id);
            } catch (sErr) {
                console.error("Streak calculation error:", sErr);
            }

            try {
                const today = new Date().toISOString().split('T')[0];
                await User.findByIdAndUpdate(userId, {
                    $set: { [`activity.${today}`]: true }
                });
            } catch (aErr) {
                console.error("Activity tracking error:", aErr);
            }
        }

        const errorCase = testresult.find(t => t.status_id !== 3);
        res.status(201).json({
            success: status,
            statusDescription: errorCase?.status?.description || null,
            testcases: testresult,
            totalTestCases: testCasesToRun.length,
            passedTestCases: testcasesPassed,
            errormessage,
            runtime: parseFloat(runtime.toFixed(3)),
            memory
        });
    } catch (err) {
        console.error("SubmitCode Error:", err);
        res.status(500).json({
            Error: err.message || "Internal server error! Kindly try again."
        });
    }
};

const runcode = async (req, res) => {
    try {
        const userId = req.userfind._id;
        const problemId = req.params.id;
        const { code, language } = req.body;

        if (!userId || !problemId || !code || !language) {
            return res.status(400).send("Some field is missing");
        }

        const problem = await Problem.findById(problemId);
        if (!problem) {
            return res.status(404).json({ Error: "Problem not found" });
        }

        const testCasesToRun = problem.visibletestCases && problem.visibletestCases.length > 0
            ? problem.visibletestCases
            : [];

        if (testCasesToRun.length === 0) {
            return res.status(400).json({ Error: "No visible test cases found." });
        }

        const languageId = getLangaugeById(language);
        const totalTestCases = testCasesToRun.length;

        const submissions = testCasesToRun.map((testcase) => ({
            source_code: code,
            language_id: languageId,
            stdin: (testcase.input !== undefined ? testcase.input : testcase.stdin)?.toString() || "",
            expected_output: (testcase.Output !== undefined ? testcase.Output : testcase.output)?.toString()?.trim() || ""
        }));

        const submitResult = await submitBatch(submissions);
        const resulttoken = submitResult.map((value) => value.token);
        const testresult = await submittoken(resulttoken);

        let testcasesPassed = 0;
        let status = "accepted";
        let errormessage = null;

        for (const test of testresult) {
            if (test.status_id === 3) {
                testcasesPassed += 1;
            } else if (test.status_id === 4) {
                if (status === "accepted") status = "wrong";
                if (!errormessage) errormessage = test.stderr || test.compile_output || "Wrong Answer";
            } else {
                status = "error";
                if (!errormessage) errormessage = formatTestError(test);
            }
        }

        if (testcasesPassed !== totalTestCases && status === "accepted") {
            status = "wrong";
        }

        const errorCase = testresult.find(t => t.status_id !== 3);
        res.status(201).json({
            success: status,
            statusDescription: errorCase?.status?.description || null,
            testcases: testresult,
            totalTestCases: totalTestCases,
            testcasesPassed: testcasesPassed,
            errormessage
        });
    } catch (err) {
        console.error("RunCode Error:", err);
        res.status(500).json({
            Error: err.message || "Internal server error"
        });
    }
};

module.exports = { submitCode, runcode };
