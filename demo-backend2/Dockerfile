FROM python:3.11-slim
WORKDIR /app
COPY sa/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt && python -m textblob.download_corpora
COPY sa/ ./
EXPOSE 5000
CMD ["python", "sentiment_analysis.py"]
