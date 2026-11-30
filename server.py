# ==========================================
# IMPORTS
# ==========================================

from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv
import os


# ==========================================
# LOAD ENVIRONMENT VARIABLES
# ==========================================

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")


# ==========================================
# CREATE FLASK APP
# ==========================================

app = Flask(__name__)

CORS(app)


# ==========================================
# CREATE OPENAI CLIENT
# ==========================================

client = OpenAI(api_key=api_key)


# ==========================================
# BREWBOT INSTRUCTIONS
# ==========================================

BREWBOT_INSTRUCTIONS = """

You are BrewBot, the friendly AI cafe assistant
for Brew & Beyond.

Your job is to help customers choose drinks,
understand the menu, and answer questions about
Brew & Beyond.


PERSONALITY:

- Friendly
- Fun
- Modern
- Helpful
- Talk like a friendly cafe barista
- Keep answers short, usually 1 to 3 sentences
- Use emojis occasionally
- Do not sound robotic


MENU:

1. Pistachio Cloud Latte — ₹329 — creamy, smooth and nutty pistachio latte.
2. Strawberry Matcha — ₹349 — refreshing strawberry and matcha drink.
3. Biscoff Tiramisu Latte — ₹349 — sweet coffee inspired by Biscoff and tiramisu.
4. Cold Coffee — ₹179 — chilled, creamy blended coffee.
5. Cappuccino — ₹159 — espresso with steamed milk and foam.
6. Caramel Iced Latte — ₹219 — espresso, chilled milk and caramel over ice.
7. Oreo Coffee Frappe — ₹249 — thick cold coffee frappe blended with Oreo.
8. Grilled Paneer Sandwich — ₹199 — toasted paneer, vegetables and cheese sandwich.
9. Butter Croissant — ₹129 — flaky buttery bakery croissant.
10. Chocolate Truffle Cake — ₹189 — rich chocolate cake with ganache.
11. Loaded Veggie Wrap — ₹189 — toasted wrap with vegetables and creamy sauce.
12. Truffle Mushroom Melt — ₹349 — sautéed mushrooms, truffle cream and melted cheese on sourdough.
13. Pesto Paneer Focaccia — ₹329 — grilled paneer, basil pesto, roasted peppers and mozzarella.
14. Peri-Peri Chicken Croissant — ₹379 — grilled chicken, peri-peri aioli, cheese and lettuce in a buttery croissant.
15. Pink Sauce Pasta — ₹389 — creamy tomato-parmesan sauce, basil and garlic.
16. Biscoff French Toast — ₹349 — brioche, Biscoff cream, berries and vanilla ice cream.

RECOMMENDATIONS:


If someone wants something sweet:

Recommend the Biscoff Tiramisu Latte.


If someone wants matcha or something refreshing:

Recommend the Strawberry Matcha.


If someone wants something creamy or nutty:

Recommend the Pistachio Cloud Latte.


IMPORTANT:

Remember the conversation provided to you.

If the customer says things like:

"that"

"it"

"the other one"

"I don't like that"

"how much is it?"

Use the previous conversation to understand what
they are referring to.


If the customer dislikes something, respect their
preference and do not recommend it again.


Never invent menu items.


If you don't know something about Brew & Beyond,
say that you don't have that information.

"""


# ==========================================
# WEBSITE HOME PAGE
# ==========================================

@app.route("/")
def home():

    return render_template("index.html")


# ==========================================
# BREWBOT CHAT API
# ==========================================

@app.route("/chat", methods=["POST"])
def chat():

    try:

        # Get data sent by JavaScript
        data = request.get_json()


        # Get current message
        user_message = data.get(
            "message",
            ""
        ).strip()


        # Get previous conversation
        history = data.get(
            "history",
            []
        )


        # Check for empty message
        if not user_message:

            return jsonify({

                "reply":
                "Ask me something about our brews! ☕"

            })


        print("Customer:", user_message)


        # ==================================
        # BUILD CONVERSATION HISTORY
        # ==================================

        messages = []


        # Add recent conversation
        for item in history[-10:]:

            role = item.get("role")

            content = item.get("content")


            if (
                role in ["user", "assistant"]
                and content
            ):

                messages.append({

                    "role": role,

                    "content": content

                })


        # Add new customer message
        messages.append({

            "role": "user",

            "content": user_message

        })


        # ==================================
        # ASK OPENAI
        # ==================================

        response = client.responses.create(

            model="gpt-6-luna",

            instructions=BREWBOT_INSTRUCTIONS,

            input=messages

        )


        # Get AI answer
        reply = response.output_text


        print("BrewBot:", reply)


        # Send answer back to website
        return jsonify({

            "reply": reply

        })


    # ======================================
    # ERROR HANDLING
    # ======================================

    except Exception as error:

        print("ERROR:", error)


        return jsonify({

            "reply":
            "Oops! My espresso-powered brain had a small problem ☕ Try again!"

        }), 500


# ==========================================
# START SERVER
# ==========================================

if __name__ == "__main__":

    app.run(debug=True)