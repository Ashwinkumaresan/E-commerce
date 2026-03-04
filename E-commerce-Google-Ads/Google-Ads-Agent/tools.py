import requests
import json
from langchain_core.tools import tool
from langchain_ollama import ChatOllama
from config import NODE_BACKEND, PRODUCT_API

llm = ChatOllama(model="mistral:latest", temperature=0.4)


# ----------------------
# 1️⃣ List Products
# ----------------------
@tool
def list_products():
    """Fetch all products from ecommerce API."""
    try:
        res = requests.get(PRODUCT_API, timeout=10)
        return res.json()
    except:
        return {"error": "Product API unavailable"}


# ----------------------
# 2️⃣ Fetch Single Product
# ----------------------
@tool
def fetch_product(product_id: str):
    """Fetch product details by ID."""
    try:
        res = requests.get(f"{PRODUCT_API}/{product_id}", timeout=10)
        return res.json()
    except:
        return {"error": "Product fetch failed"}


# ----------------------
# 3️⃣ Generate Ad Copy
# ----------------------
@tool
def generate_ad_copy(product_id: str, tone: str = "professional"):
    """Generate ad headlines and descriptions."""
    product = fetch_product.invoke(product_id)

    prompt = f"""
    Create Google Responsive Search Ad copy.

    Product: {product.get('productName')}
    Price: {product.get('price')}
    Description: {product.get('description')}

    Tone: {tone}

    Generate:
    - 5 Headlines (max 30 characters)
    - 2 Descriptions (max 90 characters)

    Return valid JSON:
    {{
        "headlines": [],
        "descriptions": []
    }}
    """

    result = llm.invoke(prompt).content
    return json.loads(result)


# ----------------------
# 4️⃣ Launch Campaign
# ----------------------
@tool
def launch_campaign(customer_id: str, product_id: str, daily_budget: int):
    """Create full campaign for selected product."""

    product = fetch_product.invoke(product_id)
    ad_copy = generate_ad_copy.invoke(product_id)

    product_name = product.get("productName")
    final_url = product.get("productUrl")

    # Create Campaign
    requests.post(
        f"{NODE_BACKEND}/api/google-ads/create-test-campaign",
        json={
            "campaignName": product_name,
            "dailyBudgetMicros": daily_budget * 1_000_000
        },
        headers={"x-customer-id": customer_id}
    )

    campaigns = requests.get(
        f"{NODE_BACKEND}/api/google-ads/list-campaigns",
        headers={"x-customer-id": customer_id}
    ).json()

    campaign_id = campaigns["campaigns"][-1]["id"]

    # Create Ad Group
    requests.post(
        f"{NODE_BACKEND}/api/google-ads/create-ad-group",
        json={
            "campaignId": campaign_id,
            "adGroupName": f"{product_name} Group"
        },
        headers={"x-customer-id": customer_id}
    )

    ad_groups = requests.get(
        f"{NODE_BACKEND}/api/google-ads/list-ad-groups",
        headers={"x-customer-id": customer_id}
    ).json()

    ad_group_id = ad_groups["adGroups"][-1]["id"]

    # Create Ad
    ad_res = requests.post(
        f"{NODE_BACKEND}/api/google-ads/create-ad",
        json={
            "adGroupId": ad_group_id,
            "finalUrl": final_url,
            "headlines": ad_copy["headlines"],
            "descriptions": ad_copy["descriptions"],
            "adName": f"{product_name} Ad"
        },
        headers={"x-customer-id": customer_id}
    )

    return ad_res.json()