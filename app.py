from flask import Flask, render_template, send_from_directory

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/offline')
def index():
    return render_template('offline.html')



@app.route('/manifest.json')
def manifest():
    return send_from_directory(
        app.static_folder,
        'manifest.json',
        mimetype='application/manifest+json'
    )

@app.route('/sw.js')
def sw():
    return send_from_directory(
    app.static_folder,
    'sw.js',
    mimetype='application/manifest+json'
    )

