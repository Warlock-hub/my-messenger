const http = require("http");
const fs = require("fs");
const path = require("path");
const {
  db,
  registerUser,
  authenticateUser,
  createSession,
  verifySession,
} = require("./database.js");
const PORT = 3000;

function parseCookies(cookieHeader) {
  const cookies = {};
  if (cookieHeader) {
    cookieHeader.split(";").forEach((cookie) => {
      const parts = cookie.split("=");
      cookies[parts[0].trim()] = parts[1]?.trim();
    });
  }
  return cookies;
}

const server = http.createServer((req, res) => {
  console.log(`${new Date().toLocaleTimeString()} ${req.method} ${req.url}`);

  if (req.method === "GET" && req.url.match(/\.(html|css|js)$/)) {
    const filePath = path.join(__dirname, "public", req.url);
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("File not found");
      } else {
        const ext = path.extname(filePath);
        const contentType =
          {
            ".html": "text/html",
            ".css": "text/css",
            ".js": "text/javascript",
          }[ext] || "text/plain";

        res.writeHead(200, { "Content-Type": contentType });
        res.end(data);
      }
    });
  } else if (req.url === "/register" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const { username, password } = JSON.parse(body);
        registerUser(username, password, (err, user) => {
          if (err) {
            res.writeHead(400);
            res.end(err.message);
          } else {
            res.writeHead(200, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ message: "User created", user }));
          }
        });
      } catch (error) {
        res.writeHead(400);
        res.end("Invalid JSON");
      }
    });
  } else if (req.url === "/login" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const { username, password } = JSON.parse(body);
        authenticateUser(username, password, (err, user) => {
          if (err) {
            res.writeHead(401);
            res.end(err.message);
          } else {
            res.writeHead(200, {
              "Content-Type": "application/json",
              "Set-Cookie": `user=${user.username}; HttpOnly; Max-Age=3600; Path=/`,
            });
            res.end(JSON.stringify({ message: "Login successful", user }));
          }
        });
      } catch (error) {
        res.writeHead(400);
        res.end("Invalid JSON");
      }
    });
  } else if (req.url === "/" && req.method === "GET") {
    fs.readFile(path.join(__dirname, "public", "index.html"), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("Server error");
      } else {
        res.writeHead(200, { "Content-Type": "text/html" });
        res.end(data);
      }
    });
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

server.listen(PORT, () => {
  console.log(`Сервер запущен на порт ${PORT}`);
  console.log(`Открой в браузере: http://localhost:${PORT}`);
});

process.on("SIGINT", () => {
  console.log("\nServer stopped");
  db.close();
  process.exit(0);
});
