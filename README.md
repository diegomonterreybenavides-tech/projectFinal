# Bodhi Retail Assistant | AI Agent Experience

## Problem Statement
In the modern retail landscape, customers often face "choice overload" or struggle to find specific product information (like inventory status) without navigating through multiple pages. Retailers need a scalable way to provide personalized, data-driven assistance that moves beyond simple FAQ bots to intelligent agents capable of understanding context and accessing real-time data.

## Solution Overview
The **Bodhi Retail Assistant** is an end-to-end AI agent solution designed to simulate a real-world implementation using **Bodhi** and **Slingshot Studio**. It provides:
- A high-fidelity, chat-based user interface.
- A simulated backend workflow representing an agentic orchestration layer.
- Data-driven decision making using a CSV-based product catalog.
- Personalized product recommendations and real-time inventory checking.

## Architecture
The system follows a modular architecture:
1.  **Frontend (UI):** A responsive web interface built with HTML5 and Tailwind CSS. It communicates with the backend via RESTful APIs.
2.  **Workflow Engine (Simulated Bodhi/Slingshot):** A FastAPI-based backend that orchestrates the agent logic.
3.  **Agent (RetailPersonalizationAgent):** The core intelligence that:
    - Parses user intent.
    - Determines if a specific "Skill" is needed.
    - Queries the data source.
    - Generates a structured response.
4.  **Data Layer:** A CSV file (`data/products.csv`) acting as the "Source of Truth" for product information and inventory.

## Data Source Explanation
The system integrates with a `products.csv` file containing:
- `id`, `name`, `category`, `price`, `description`, `inventory_count`.

The agent uses this data to:
- **Validate responses:** Ensuring recommended products actually exist.
- **Enrich responses:** Adding pricing and description details to the chat.
- **Make decisions:** Checking `inventory_count` to inform the user about availability (e.g., hiding or flagging out-of-stock items).

## Scenarios Covered

### Happy Path
1.  **General Inquiry:** User asks "I need a new monitor." -> Agent filters for "Electronics," finds the "UltraView 4K Monitor," and recommends it with price and description.
2.  **Inventory Check (Skill):** User asks "Is the EcoLuxe Bamboo Sheets in stock?" -> Agent activates the `Inventory Checker` skill, looks up the specific product, and confirms availability.

### Edge Cases
1.  **Out of Stock:** User asks about the "TerraCotta Succulent Planter." -> Agent identifies the product but informs the user it is currently out of stock.
2.  **Unknown Intent:** User asks about something not in the catalog (e.g., "Do you sell cars?"). -> Agent provides a graceful fallback message explaining its capabilities.

## Technical Implementation Details
- **Backend:** FastAPI (Python)
- **Frontend:** HTML, Tailwind CSS (CDN), FontAwesome
- **Agent Skill:** `check_inventory_skill` function in `backend/main.py`.

## Future Improvements
- **Integration with LLMs:** Currently, the logic is heuristic-based for simulation. Integrating a real LLM (like GPT-4) would allow for more natural language understanding.
- **Persistent Memory:** Adding a database to store user preferences across sessions.
- **Direct Checkout:** Integrating with an e-commerce API to allow users to add items to their cart directly from the chat.

## Running Locally
1. **Start Backend:**
   ```bash
   cd backend
   python main.py
   ```
2. **Open Frontend:**
   Open `frontend/index.html` in any modern web browser.
