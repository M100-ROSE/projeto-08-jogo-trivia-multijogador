FROM python:3.11-slim

WORKDIR /app

COPY index.html ./

EXPOSE 3001

CMD ["python", "-m", "http.server", "3001"]