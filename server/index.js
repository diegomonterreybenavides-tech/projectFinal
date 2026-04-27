const express = require('express');
const axios = require('axios');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const SAPIEN_API_KEY = process.env.SAPIEN_API_KEY;
const SAPIEN_TASK_ID = process.env.SAPIEN_TASK_ID;
const SAPIEN_WORKFLOW_ID = process.env.SAPIEN_WORKFLOW_ID;

const sapiensApi = axios.create({
    baseURL: 'https://sapientaiproducts.com/save/api/v1',
    headers: {
        'Authorization': `Bearer ${SAPIEN_API_KEY}`,
        'Content-Type': 'application/json'
    }
});

app.post('/api/chat', async (req, res) => {
    const { message, sessionId, agentType = 'retail-assistant' } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        // 1. Trigger the workflow run
        const runResponse = await sapiensApi.post(`/tasks/${SAPIEN_TASK_ID}/runs`, {
            runName: `Chat Run ${new Date().toISOString()}`,
            overrides: {
                workflow: SAPIEN_WORKFLOW_ID,
                variables: {
                    agentType,
                    input: message,
                    output: JSON.stringify({}),
                    sessionId: sessionId || 'default-session',
                    timestamp: new Date().toISOString()
                }
            }
        });

        const runId = runResponse.data.id || runResponse.data.runId;
        // Note: The curl showed it returns something, I'll check runId in response.
        // If it's not directly in runResponse.data.id, I might need to adjust based on actual API response structure.

        if (!runId) {
            console.error('Run ID not found in response:', runResponse.data);
            throw new Error('Failed to trigger workflow: No run ID returned');
        }

        console.log(`Started run: ${runId}`);

        // 2. Polling for result
        let attempts = 0;
        const maxAttempts = 30; // 30 attempts, 2 seconds each = 60 seconds timeout
        const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

        while (attempts < maxAttempts) {
            await delay(2000);
            attempts++;

            const statusResponse = await sapiensApi.get(`/tasks/${SAPIEN_TASK_ID}/runs`);
            // Assuming the list of runs contains our runId and its status
            const run = Array.isArray(statusResponse.data) ? statusResponse.data.find(r => r.id === runId) : null;

            if (run) {
                console.log(`Run ${runId} status: ${run.status}`);
                if (run.status === 'COMPLETED' || run.status === 'SUCCEEDED') {
                    // Extract result - this depends on where the output is stored in the API response
                    return res.json({ response: run.output || run.result || 'No output found' });
                } else if (run.status === 'FAILED' || run.status === 'ERROR') {
                    return res.status(500).json({ error: 'Workflow run failed', details: run.error || run.status });
                }
            } else {
                // If it's not in the list, maybe we should try getting the specific run if endpoint exists
                try {
                    const specificRunResponse = await sapiensApi.get(`/tasks/${SAPIEN_TASK_ID}/runs/${runId}`);
                    const specificRun = specificRunResponse.data;
                    console.log(`Specific Run ${runId} status: ${specificRun.status}`);

                    if (specificRun.status === 'COMPLETED' || specificRun.status === 'SUCCEEDED') {
                        return res.json({ response: specificRun.output || specificRun.result || 'No output found' });
                    } else if (specificRun.status === 'FAILED' || specificRun.status === 'ERROR') {
                        return res.status(500).json({ error: 'Workflow run failed', details: specificRun.error || specificRun.status });
                    }
                } catch (err) {
                    console.log(`Waiting for run ${runId} to appear...`);
                }
            }
        }

        res.status(504).json({ error: 'Workflow timeout' });

    } catch (error) {
        console.error('Error in /api/chat:', error.response ? error.response.data : error.message);
        res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
