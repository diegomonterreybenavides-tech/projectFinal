# Retail AI Assistant - Project Final

## Problem Statement
Retail customers often need quick and accurate information about products, orders, and support. Relying solely on LLMs can lead to hallucinations regarding product availability or specific company policies. This solution provides a chat-based interface that connects to a specialized backend agent workflow to deliver reliable, data-driven responses.

## Solution Overview
This project is a full-stack AI-powered chatbot designed for the retail industry. It features:
- A modern, responsive React frontend.
- A Node.js/Express backend.
- Integration with an external AI Agent workflow (Sapien AI/Slingshot Studio).
- Real-time status polling for long-running AI tasks.

## Architecture
### Frontend
- **React + Vite**: For a fast and interactive user experience.
- **Tailwind CSS**: For clean, professional styling.
- **Lucide React**: For intuitive iconography.
- **State Management**: Handles message history, loading states (thinking...), and unique session IDs.

### Backend
- **Express.js**: Orchestrates communication between the frontend and the AI services.
- **Workflow Integration**: Triggers runs on the Sapien AI platform using a POST request.
- **Polling Logic**: Since the AI processing is asynchronous, the backend polls the run status until completion or timeout.

### Agent Flow
1. **User Input**: Message captured via the UI.
2. **Backend Trigger**: Backend sends the message + metadata (sessionId, agentType, timestamp) to the Sapien AI task runner.
3. **Agent Processing**: The remote workflow (Workflow ID: `26564a72-ae4b-4217-b5ab-1eea82a9c8ac`) processes the input using its internal retail knowledge base and agents.
4. **Result Capture**: Backend polls the status and retrieves the final output.
5. **UI Update**: The structured response is displayed to the user.

## Data Source Explanation
The solution integrates with a remote workflow that serves as the primary data source. This workflow is configured to be "context-aware" by accessing a retail catalog and knowledge base (managed within Slingshot Studio/Bodhi). The agent uses this data to validate product availability and provide accurate recommendations, ensuring responses are not just based on general LLM knowledge but on specific, reliable retail data.

## Scenarios Covered
### Happy Path
- User asks a product-related question.
- Backend successfully triggers the run.
- Polling confirms success and returns the agent's response.
- Chat interface updates smoothly with auto-scroll.

### Edge Cases
- **Empty Input**: Prevented at the UI level.
- **Workflow Errors**: If the remote run fails (status: ERROR or FAILED), the backend captures the error and displays a user-friendly error message in the chat.
- **Timeouts**: The backend includes a timeout mechanism (60s) for the polling loop to prevent infinite hangs.
- **Network Issues**: Errors during fetch are caught and displayed as "Error: [Details]".

## Future Improvements
- **Local Data Enrichment**: Adding a secondary local cache/JSON for even faster responses to common queries.
- **Authentication**: Implementing user login to track history across sessions.
- **Rich Media**: Support for displaying product images and links directly in the chat bubbles.
- **Streaming**: Implementing Server-Sent Events (SSE) for streaming responses if supported by the upstream API.
