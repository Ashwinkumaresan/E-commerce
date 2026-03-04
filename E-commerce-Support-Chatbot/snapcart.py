#!/usr/bin/env python3
"""
SnapCart – Enterprise Ecommerce Assistant
✔ Context aware
✔ Hybrid search (exact + semantic)
✔ Field queries
✔ Smart compare modes
✔ Recommendation handling
✔ Clarification handling
✔ Structured JSON output
✔ No hallucination
"""

import re
import requests
import numpy as np
from sentence_transformers import SentenceTransformer
from langchain_ollama import ChatOllama

# ------------------------------------------------------------
# CONFIG
# ------------------------------------------------------------
PRODUCT_API = "https://api.lancer.drmcetit.com/api/Snapdeal/product/"
EMBED_MODEL = "all-MiniLM-L6-v2"
MODEL_NAME = "mistral"
MAX_RESULTS = 8
SIMILARITY_THRESHOLD = 0.55

# ------------------------------------------------------------
# CONTEXT MEMORY
# ------------------------------------------------------------
conversation_state = {
    "last_product_id": None,
    "last_intent": None
}

# ------------------------------------------------------------
# LOAD MODEL
# ------------------------------------------------------------
llm = ChatOllama(model=MODEL_NAME, temperature=0)

embedder = SentenceTransformer(EMBED_MODEL)

# ------------------------------------------------------------
# FETCH PRODUCTS
# ------------------------------------------------------------
def fetch_products():
    try:
        r = requests.get(PRODUCT_API, timeout=10)
        return r.json()
    except:
        return []

products = fetch_products()

# ------------------------------------------------------------
# FETCH PRODUCT BY ID
# ------------------------------------------------------------
def fetch_product_by_id(pid):
    try:
        r = requests.get(f"{PRODUCT_API}{pid}", timeout=10)
        return r.json()
    except:
        return None

# ------------------------------------------------------------
# PRICE FORMAT
# ------------------------------------------------------------
def format_price(product):
    value = product.get("offerPrice") or product.get("price") or 0
    try:
        return f"₹{float(value):,.2f}"
    except:
        return "₹0.00"

# ------------------------------------------------------------
# BUILD SEARCH INDEX
# ------------------------------------------------------------
texts = [
    (p.get("title", "") + " " + p.get("description", "")).strip()
    for p in products
]

embeddings = embedder.encode(texts, convert_to_numpy=True) if products else None

# ------------------------------------------------------------
# HYBRID SEARCH
# ------------------------------------------------------------
def hybrid_search(query):
    if not products or embeddings is None:
        return []

    query_lower = query.lower()
    query_words = set(query_lower.split())

    q_vec = embedder.encode([query], convert_to_numpy=True)[0]
    semantic_scores = (embeddings @ q_vec) / (
        np.linalg.norm(embeddings, axis=1) * np.linalg.norm(q_vec) + 1e-9
    )

    scored_results = []

    for idx, product in enumerate(products):
        score = semantic_scores[idx]

        title = product.get("title", "").lower()
        category = product.get("category", "").lower()
        subcategory = product.get("subcategory", "").lower()
        brand = product.get("brand", "").lower()

        # Word overlap boost
        title_words = set(title.split())
        overlap = len(query_words & title_words)
        score += overlap * 0.15

        # Category boost
        if query_lower in category:
            score += 0.2

        # Subcategory boost
        if query_lower in subcategory:
            score += 0.2

        # Brand boost
        if query_lower in brand:
            score += 0.15

        scored_results.append((score, product))

    scored_results.sort(reverse=True, key=lambda x: x[0])

    # Lower threshold to be safer
    filtered = [p for s, p in scored_results if s >= 0.40]

    return filtered[:MAX_RESULTS]
# ------------------------------------------------------------
# INTENT CLASSIFIER
# ------------------------------------------------------------
def classify_intent(user_input):
    prompt = f"""
Classify ecommerce intent. Return JSON only.

Possible intents:
- greeting
- search
- details
- field_query
- compare
- recommendation
- general

User: "{user_input}"

Return:
{{"intent": "..."}}
"""

    try:
        result = llm.invoke(prompt).content
        return eval(result)
    except:
        return {"intent": "general"}



def calculate_price_difference(p1, p2):
    try:
        price1 = float(p1.get("offerPrice") or p1.get("price") or 0)
        price2 = float(p2.get("offerPrice") or p2.get("price") or 0)
        diff = abs(price1 - price2)
        return f"₹{diff:,.2f}"
    except:
        return "N/A"

# ------------------------------------------------------------
# MAIN PROCESS FUNCTION
# ------------------------------------------------------------
def process_query(user_input):

    # ---------------- DIRECT DETAILS FROM CLARIFICATION ----------------
    if user_input.startswith("details:"):
        pid = user_input.split(":")[1]
        product = fetch_product_by_id(pid)

        if not product:
            return {"type": "text", "message": "Product not found."}

        conversation_state["last_product_id"] = product["productId"]

        return {
            "type": "details",
            "productId": product["productId"],
            "title": product["title"],
            "price": format_price(product),
            "offer": product.get("offer"),
            "rating": product.get("rating"),
            "keyPoints": list(product.get("others", {}).values()) if product.get("others") else [],
            "description": product.get("description"),
            "image": product.get("image")
        }

    if any(word in user_input.lower() for word in ["price", "offer", "rating", "review"]):
        intent = "field_query"
    else:
        intent_data = classify_intent(user_input)
        intent = intent_data.get("intent", "general")

    # ---------------- INTENT CLASSIFICATION ----------------
    intent_data = classify_intent(user_input)
    intent = intent_data.get("intent", "general")

    # ---------------- GREETING ----------------
    if intent == "greeting":
        return {
            "type": "text",
            "message": "Hello! How can I assist you today?"
        }

    # ---------------- SEARCH ----------------
    if intent == "search":
        results = hybrid_search(user_input)

        if not results:
            return {"type": "text", "message": "No matching products found."}

        return {
            "type": "search",
            "products": [
                {
                    "id": p["productId"],
                    "title": p["title"],
                    "price": format_price(p),
                    "category": p.get("category"),
                    "description": p.get("description"),
                    "image": p.get("image")
                } for p in results
            ]
        }

    # ---------------- DETAILS ----------------
    if intent == "details":
        matches = hybrid_search(user_input)

        if len(matches) > 1:
            return {
                "type": "clarification",
                "options": [
                    {"id": p["productId"], "title": p["title"]}
                    for p in matches[:2]
                ]
            }

        if matches:
            product = fetch_product_by_id(matches[0]["productId"])
            conversation_state["last_product_id"] = product["productId"]

            return {
                "type": "details",
                "productId": product["productId"],
                "title": product["title"],
                "price": format_price(product),
                "offer": product.get("offer"),
                "rating": product.get("rating"),
                "keyPoints": list(product.get("others", {}).values()) if product.get("others") else [],
                "description": product.get("description"),
                "image": product.get("image")
            }

    # ---------------- FIELD QUERY ----------------
    if intent == "field_query":
        pid = conversation_state.get("last_product_id")

        if not pid:
            return {"type": "text", "message": "Please specify the product first."}

        product = fetch_product_by_id(pid)

        if "price" in user_input.lower():
            return {
                "type": "field",
                "field": "price",
                "value": format_price(product)
            }

        if "offer" in user_input.lower():
            return {
                "type": "field",
                "field": "offer",
                "value": f"{product.get('offer')}% Off"
            }

        if "rating" in user_input.lower():
            return {
                "type": "field",
                "field": "rating",
                "value": product.get("rating")
            }

        if "review" in user_input.lower():
            return {
                "type": "field",
                "field": "review",
                "value": product.get("review")
            }

    # ---------------- COMPARE ----------------
    if intent == "compare":
        ids = re.findall(r"\d+", user_input)

        if len(ids) >= 2:
            p1 = fetch_product_by_id(ids[0])
            p2 = fetch_product_by_id(ids[1])

            if not p1 or not p2:
                return {"type": "text", "message": "One of the products not found."}

            return {
                "type": "compare",
                "product1": {
                    "title": p1.get("title", "Information not available"),
                    "price": format_price(p1),
                    "rating": p1.get("rating"),
                    "review": p1.get("review"),
                    "description": p1.get("description")
                },
                "product2": {
                    "title": p2.get("title", "Information not available"),
                    "price": format_price(p2),
                    "rating": p2.get("rating"),
                    "review": p2.get("review"),
                    "description": p2.get("description")
                },
                "difference": calculate_price_difference(p1, p2)
            }

    # ---------------- RECOMMENDATION ----------------
    if intent == "recommendation":
        results = hybrid_search(user_input)

        sorted_results = sorted(
            results,
            key=lambda x: x.get("rating", 0),
            reverse=True
        )

        return {
            "type": "recommendation",
            "products": [
                {
                    "id": p["productId"],
                    "title": p["title"],
                    "price": format_price(p),
                    "rating": p.get("rating"),
                    "image": p.get("image")
                } for p in sorted_results[:5]
            ]
        }

    return {
        "type": "text",
        "message": "Please refine your request."
    }