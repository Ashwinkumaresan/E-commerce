import os
from dotenv import load_dotenv

load_dotenv()

NODE_BACKEND = os.getenv("NODE_BACKEND", "http://127.0.0.1:4000")
PRODUCT_API = "https://api.lancer.drmcetit.com/api/Snapdeal/product"