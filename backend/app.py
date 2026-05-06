from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from pdf_generator import generate_pdf
import io
import os

app = Flask(__name__)
CORS(app, origins=["*"])

@app.route("/", methods=["GET"])
def health():
    return jsonify({"status": "MV AROL PDF Backend Running 🔁"})

@app.route("/generate-pdf", methods=["POST"])
def create_pdf():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "No data provided"}), 400

        content = data.get("content", "")
        theme = data.get("theme", {})
        title = data.get("title", "My Document")

        pdf_buffer = generate_pdf(content, theme, title)

        return send_file(
            pdf_buffer,
            mimetype="application/pdf",
            as_attachment=True,
            download_name=f"{title.replace(' ', '_')}.pdf"
        )
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)
