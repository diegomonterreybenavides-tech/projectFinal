import os
import csv
import json
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Slingshot Studio Mock Backend")

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE = os.path.join(os.path.dirname(__file__), "../data/products.csv")

class ChatMessage(BaseModel):
    role: str
    content: str

class WorkflowRequest(BaseModel):
    messages: List[ChatMessage]

class Product(BaseModel):
    id: int
    name: str
    category: str
    price: float
    description: str
    inventory_count: int

def load_products() -> List[Product]:
    products = []
    try:
        with open(DATA_FILE, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                products.append(Product(
                    id=int(row['id']),
                    name=row['name'],
                    category=row['category'],
                    price=float(row['price']),
                    description=row['description'],
                    inventory_count=int(row['inventory_count'])
                ))
    except Exception as e:
        print(f"Error loading products: {e}")
    return products

# Agent Skill: Inventory Checker
def check_inventory_skill(product_name: str, products: List[Product]) -> str:
    for p in products:
        if product_name.lower() in p.name.lower():
            if p.inventory_count > 0:
                return f"Yes, we have {p.name} in stock ({p.inventory_count} units left)."
            else:
                return f"I'm sorry, but {p.name} is currently out of stock."
    return f"I couldn't find a product named '{product_name}' in our catalog."

# Agent Logic: Decision Making based on Data
def process_workflow(user_query: str) -> str:
    products = load_products()
    user_query_lower = user_query.lower()

    # Check if user is asking about inventory specifically (Skill activation)
    if any(word in user_query_lower for word in ["stock", "available", "inventory", "have"]):
        # Simple extraction of product name - in a real agent this would be more sophisticated
        for p in products:
            # Check if any significant part of the product name is in the query
            name_parts = [part.lower() for part in p.name.split() if len(part) > 3]
            if p.name.lower() in user_query_lower or any(part in user_query_lower for part in name_parts):
                return check_inventory_skill(p.name, products)

    # Recommendation logic
    recommendations = []
    if "electronic" in user_query_lower or "tech" in user_query_lower:
        recommendations = [p for p in products if p.category == "Electronics"]
    elif "cloth" in user_query_lower or "wear" in user_query_lower or "apparel" in user_query_lower:
        recommendations = [p for p in products if p.category == "Apparel"]
    elif "home" in user_query_lower or "house" in user_query_lower:
        recommendations = [p for p in products if p.category == "Home"]
    else:
        # Generic search
        search_terms = [term for term in user_query_lower.split() if len(term) > 2]
        recommendations = [
            p for p in products
            if any(term in p.name.lower() for term in search_terms) or
               any(term in p.category.lower() for term in search_terms)
        ]

    if recommendations:
        resp = "Based on our catalog, I recommend:\n"
        for p in recommendations[:3]: # Limit to top 3
            stock_status = "In Stock" if p.inventory_count > 0 else "Out of Stock"
            resp += f"- **{p.name}** (${p.price}): {p.description} [{stock_status}]\n"
        return resp

    return "I'm here to help you find the best products in our retail store! You can ask about Electronics, Apparel, or Home goods, or check if something is in stock."

@app.post("/api/workflow")
async def run_workflow(request: WorkflowRequest):
    if not request.messages:
        raise HTTPException(status_code=400, detail="No messages provided")

    last_user_message = request.messages[-1].content

    response_content = process_workflow(last_user_message)

    return {
        "role": "assistant",
        "content": response_content,
        "metadata": {
            "agent": "RetailPersonalizationAgent",
            "workflow": "Slingshot-Studio-v1",
            "data_source": "products.csv"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
