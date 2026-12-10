
import os
from flask import Flask, render_template, request, jsonify
from groq import Groq
from dotenv import load_dotenv

# Get project directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Define folder paths
TEMPLATE_DIR = os.path.join(BASE_DIR, "templates")
STATIC_DIR = os.path.join(BASE_DIR, "static")

# Initialize Flask
app = Flask(
    __name__,
    template_folder=TEMPLATE_DIR,
    static_folder=STATIC_DIR
)

# Load API key
load_dotenv(os.path.join(BASE_DIR, ".env"))

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

@app.route("/")
def home():

    html_path = os.path.join(TEMPLATE_DIR, "index.html")

    if not os.path.exists(html_path):
        return f"ERROR: index.html not found at {html_path}", 404

    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():

    try:
        data = request.get_json()
        messages = data.get("messages", [])

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful AI chatbot."
                }
            ] + messages[-20:]
        )

        return jsonify({
            "reply": response.choices[0].message.content
        })

    except Exception as e:
        print(e)
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
