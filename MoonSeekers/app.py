# app.py
from flask import Flask, render_template

# Initialize the Flask application
app = Flask(__name__)

@app.route('/')
def home():
    """
    Renders the main game page.
    """
    return render_template('index.html')

if __name__ == '__main__':
    # Runs the app on a local development server
    app.run(debug=True)