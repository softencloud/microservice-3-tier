from textblob import TextBlob
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.get('/health')
def health():
    return jsonify(status='ok', service='sentiment-python')

@app.route('/analyse/sentiment', methods=['POST'])
def analyse_sentiment():
    data = request.get_json(silent=True) or {}
    sentence = data.get('sentence')
    if not isinstance(sentence, str) or not sentence.strip():
        return jsonify(error='A non-empty sentence field is required.'), 400
    analysis = TextBlob(sentence)
    polarity = analysis.sentiment.polarity
    return jsonify(sentence=sentence, polarity=polarity)


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
