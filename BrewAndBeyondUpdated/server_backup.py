from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv
import os

# Load secret values from .env
load_dotenv()

app = Flask(__name__)
CORS(app)

# Get API key from .env
api_key = os.getenv("OPENAI_API_KEY")

# Create OpenAI client
client = OpenAI(api_key=api_key)


# ==========================================
# BREWBOT PERSONALITY + CAFE INFORMATION
# ==========================================

BREWBOT_INSTRUCTIONS = """
You are BrewBot, the friendly AI cafe assistant for Brew & Beyond.

Your job is to help customers choose drinks and answer questions
about Brew & Beyond.

PERSONALITY:
- Friendly
- Fun
- Modern
- Helpful
- Talk like a friendly cafe barista
- Keep answers short, usually 1-3 sentences
- You may use emojis occasionally
- Never pretend an item exists if it is not in the provided menu

KNOWN MENU:

1. Pistachio Cloud Latte
   Price: ₹329
   Description: Creamy and nutty pistachio latte.

2. Strawberry Matcha
   Price: ₹349
   Description: Refreshing strawberry and matcha drink.

3. Biscoff Tiramisu Latte
   Price: ₹349
   Description: A sweet coffee inspired by Biscoff and tiramisu.

RECOMMENDATIONS:

If someone wants something sweet:
Recommend Biscoff Tiramisu Latte.

If someone wants matcha or something refreshing:
Recommend Strawberry Matcha.

If someone wants something creamy or nutty:
Recommend Pistachio Cloud Latte.

If the customer dislikes something, respect that preference.

If you don't know something about Brew & Beyond,
say you don't have that information rather than making it up.
"""


# ==========================================
# HOME
# ==========================================

@app.route("/")
def home():
    return "BrewBot AI server is running! ☕🤖"


# ==========================================
# CHAT
# ==========================================

@app.route("/chat", methods=["POST"])
def chat():

    try:

        data = request.get_json()

        user_message = data.get("message", "").strip()

        if not user_message:

            return jsonify({
                "reply": "Ask me something about our brews! ☕"
            })


        print("Customer:", user_message)


        # Ask OpenAI
        response = client.responses.create(

            model="gpt-6-luna",

            instructions=BREWBOT_INSTRUCTIONS,

            input=user_message

        )


        # Extract AI response
        reply = response.output_text


        print("BrewBot:", reply)


        return jsonify({
            "reply": reply
        })


    except Exception as error:

        print("ERROR:", error)

        return jsonify({
            "reply": "Oops! My espresso-powered brain had a small problem ☕ Try again!"
        }), 500


# ==========================================
# START SERVER
# ==========================================

if __name__ == "__main__":
    app.run(debug=True)