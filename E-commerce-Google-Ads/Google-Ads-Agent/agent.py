import requests
import json
from langchain_ollama import ChatOllama

NODE_BACKEND = "http://127.0.0.1:4000"
PRODUCT_API = "https://api.lancer.drmcetit.com/api/Snapdeal/product"

llm = ChatOllama(model="mistral:latest", temperature=0.4)

# Simple in-memory session storage
SESSIONS = {}


def list_products():
    return requests.get(PRODUCT_API).json()


def fetch_product(product_id):
    return requests.get(f"{PRODUCT_API}/{product_id}").json()


def generate_ad_copy(product, tone="professional"):
    prompt = f"""
    Create Google Responsive Search Ad copy.

    Product: {product.get('title')}
    Price: {product.get('offerPrice')}
    Description: {product.get('description')}
    Tone: {tone}

    Generate:
    - 5 Headlines (max 30 chars)
    - 2 Descriptions (max 90 chars)

    Return JSON only:
    {{
      "headlines": [],
      "descriptions": []
    }}
    """

    response = llm.invoke(prompt).content
    return json.loads(response)

def handle_user_message(session_id, message, customer_id):

    if session_id not in SESSIONS:
        SESSIONS[session_id] = {}

    session = SESSIONS[session_id]
    message_lower = message.lower()

    # --------------------------------------------------
    # STEP 1: Show Products
    # --------------------------------------------------
    if "show" in message_lower and "product" in message_lower:
        products = list_products()
        return {"products": products}

    # --------------------------------------------------
    # STEP 2: Select Product
    # --------------------------------------------------
    if "select" in message_lower:
        product_id = ''.join(filter(str.isdigit, message))
        product = fetch_product(product_id)

        session["product_id"] = product_id
        session["product"] = product

        ad_copy = generate_ad_copy(product)
        session["ad_copy"] = ad_copy

        return {
            "preview": ad_copy,
            "message": "Do you want to modify the ad copy?"
        }

    # --------------------------------------------------
    # STEP 3: Modify Copy
    # --------------------------------------------------
    if "change" in message_lower or "modify" in message_lower:
        product = session.get("product")
        if not product:
            return {"message": "Please select a product first."}

        ad_copy = generate_ad_copy(product, message)
        session["ad_copy"] = ad_copy

        return {
            "preview": ad_copy,
            "message": "Is this better?"
        }

    # --------------------------------------------------
    # STEP 4: User Says NO (No Modification Needed)
    # --------------------------------------------------
    if message_lower in ["no", "nope", "looks good", "it's fine"]:
        if "ad_copy" in session:
            session["awaiting_budget"] = True
            return {"message": "Great 👍 Please provide your daily budget in dollars."}

    # --------------------------------------------------
    # STEP 5: Budget Provided
    # --------------------------------------------------
    if session.get("awaiting_budget"):
        try:
            budget = int(''.join(filter(str.isdigit, message)))
        except:
            return {"message": "Please provide a valid numeric budget."}

        session["budget"] = budget
        session["awaiting_budget"] = False
        session["awaiting_launch_confirmation"] = True

        return {
            "message": f"You're about to launch campaign with ${budget}/day budget. Confirm launch? (Yes/No)"
        }

    # --------------------------------------------------
    # STEP 6: Launch Confirmation
    # --------------------------------------------------
    if session.get("awaiting_launch_confirmation"):
        if message_lower in ["yes", "confirm", "launch"]:
            product = session.get("product")
            budget = session.get("budget")

            if not product or not budget:
                return {"message": "Session error. Please restart the flow."}

            # Create Campaign
            requests.post(
                f"{NODE_BACKEND}/api/google-ads/create-test-campaign",
                json={
                    "campaignName": product.get("title", "New Campaign"),
                    "dailyBudgetMicros": budget * 1_000_000
                },
                headers={"x-customer-id": customer_id}
            )

            session.clear()

            return {"message": "🚀 Campaign launched successfully!"}

        else:
            session.clear()
            return {"message": "Launch cancelled."}

    # --------------------------------------------------
    # FALLBACK
    # --------------------------------------------------
    return {"message": "I didn't understand. Please guide step by step."}

    if session_id not in SESSIONS:
        SESSIONS[session_id] = {}

    session = SESSIONS[session_id]

    # Step 1: Show Products
    if "show" in message.lower() and "product" in message.lower():
        products = list_products()
        return {"products": products}

    # Step 2: Select Product
    if "select" in message.lower():
        product_id = message.split()[-1]
        product = fetch_product(product_id)

        session["product_id"] = product_id
        session["product"] = product

        ad_copy = generate_ad_copy(product)
        session["ad_copy"] = ad_copy

        return {
            "preview": ad_copy,
            "message": "Do you want to modify the ad copy?"
        }
    
    # Step 3: If user says NO (no modification needed)
    if message.lower() in ["no", "nope", "looks good", "it's fine"]:
        if "ad_copy" in session:
            session["awaiting_budget"] = True
            return {"message": "Great 👍 Please provide your daily budget in dollars."}

    # Step 4: Budget Provided
    if session.get("awaiting_budget"):
        try:
            budget = int(''.join(filter(str.isdigit, message)))
        except:
            return {"message": "Please provide a valid numeric budget."}

        session["budget"] = budget
        session["awaiting_budget"] = False
        session["awaiting_launch_confirmation"] = True

    return {
        "message": f"You're about to launch campaign with ${budget}/day budget. Confirm launch? (Yes/No)"
    }

    # Step 3: Modify Copy
    if "change" in message.lower() or "modify" in message.lower():
        tone = message
        product = session.get("product")
        ad_copy = generate_ad_copy(product, tone)
        session["ad_copy"] = ad_copy

        return {
            "preview": ad_copy,
            "message": "Is this better?"
        }

    # Step 4: Confirm
    if "looks good" in message.lower() or "confirm" in message.lower():
        session["awaiting_budget"] = True
        return {"message": "Please provide daily budget in dollars."}

    # Step 5: Budget Provided
    if session.get("awaiting_budget"):
        budget = int(''.join(filter(str.isdigit, message)))
        product = session["product"]
        ad_copy = session["ad_copy"]

        # Create Campaign
        requests.post(
            f"{NODE_BACKEND}/api/google-ads/create-test-campaign",
            json={
                "campaignName": product["productName"],
                "dailyBudgetMicros": budget * 1_000_000
            },
            headers={"x-customer-id": customer_id}
        )

        return {"message": "Campaign launched successfully 🚀"}

    return {"message": "I didn't understand. Please guide step by step."}