const http = require("http");
const fs = require("fs");
const path = require("path");
const PORT = 3000;

const server = http.createServer((request, response) => {
  console.log(
    `[${new Date().toLocaleTimeString()}] ${request.method} ${request.url}`
  );

  if (request.url === "/") {
    fs.readFile(path.join(__dirname, "public", "index.html"), (err, data) => {
      if (err) {
        response.writeHead(500);
        return response.end("Ошибка сервера");
      }
      response.writeHead(200, { "Content-Type": "text/html" });
      response.end(data);
    });
  } else if (request.url.match(/.\.(css|js|png|jpg)$/)) {
    const filePath = path.join(__dirname, "punlic", request.url);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        response.writeHead(404);
        return response.end("Файл не найден");
      }
      let contenType = "text/html";
      if (request.url.endsWith(".css")) contenType = "text/css";
      if (request.url.endsWith(".js")) contenType = "text/javascript";
      if (request.url.endsWith(".png")) contenType = "image/png";
      if (request.url.endsWith(".jpg")) contenType = "image/jpeg";

      response.writeHead(200, { "Content-Type": contenType });
      response.end(data);
    });
  } else if (request.url === "/status") {
    response.writeHead(200, { "Content-Type": "text/plain" });
    response.end("🟢 Сервер работает отлично!");
  } else {
    response.writeHead(404);
    response.end("Страница не найдена");
  }
});

server.listen(PORT, () => {
  console.log(`Сервер запущен на порт ${PORT}`);
  console.log(`Открой в браузере: http://localhost:${PORT}`);
});
