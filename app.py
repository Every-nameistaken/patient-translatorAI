import os
from dotenv import load_dotenv
load_dotenv()
import json
# pyrefly: ignore [missing-import]
from flask import Flask, request, jsonify, render_template
from google import genai
from google.genai import types

app = Flask(__name__)

# Initialize the Gemini client. It will automatically pick up GEMINI_API_KEY from the environment.
try:
    client = genai.Client()
except Exception as e:
    print("Warning: Failed to initialize genai client. Check GEMINI_API_KEY environment variable.")
    client = None

SYSTEM_INSTRUCTION = """
You are an empathetic medical translator. Your job is to take complex medical jargon, doctor's notes, or clinical text and translate it into simple, easy-to-understand language for a patient.
Your tone should be warm, reassuring, and clear. Avoid using large medical terms where possible; if you must use them, briefly explain what they mean.

You must return a strict JSON object with the following structure:
{
    "translated_text": "Your simplified, empathetic explanation here."
}
"""

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/translate', methods=['POST'])
def translate():
    if not client:
        return jsonify({"error": "Gemini client not configured. Please set GEMINI_API_KEY."}), 500

    data = request.get_json()
    if not data or 'text' not in data:
        return jsonify({"error": "Missing 'text' in request body"}), 400

    medical_text = data['text']

    try:
        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=medical_text,
            config=types.GenerateContentConfig(
                system_instruction=SYSTEM_INSTRUCTION,
                response_mime_type="application/json",
            ),
        )
        
        result = json.loads(response.text)
        return jsonify(result)
    
    except Exception as e:
        print(f"Error during translation: {e}")
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8080))
    app.run(host='0.0.0.0', port=port, debug=True)
