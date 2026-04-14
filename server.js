import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT) || 8787;
const jdHost = process.env.JD_HOST || "127.0.0.1";
const jdPort = Number(process.env.JD_PORT) || 3128;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.join(__dirname, "public");

app.use(express.json({ limit: "256kb" }));
app.use(express.static(publicDir));

const splitLinks = (input) =>
  input
    .split(/\r?\n+/)
    .map((value) => value.trim())
    .filter(Boolean);

const isSupportedLink = (value) =>
  /^(https?:\/\/|ftp:\/\/|magnet:\?)/i.test(value);

const sendToEndpoint = async ({ endpoint, links, packageName, autoStart, destinationFolder }) => {
  const body = new URLSearchParams();
  const linksValue = links.join("\r\n");
  body.set("urls", linksValue);

  if (endpoint === "flashgot") {
    body.set("description", linksValue);
    body.set("referer", "mobile-link-adder");

    if (packageName) {
      body.set("package", packageName);
    }

    if (destinationFolder) {
      body.set("dir", destinationFolder);
    }

    if (autoStart) {
      body.set("autostart", "1");
    }
  } else if (endpoint === "flash") {
    body.set("source", "mobile-link-adder");
  }

  const url =
    endpoint === "flashgot"
      ? `http://${jdHost}:${jdPort}/flashgot`
      : `http://${jdHost}:${jdPort}/flash/add`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded;charset=UTF-8"
    },
    body
  });

  const raw = await response.text();
  const result = raw.trim().toLowerCase();

  if (!response.ok || result === "failed") {
    throw new Error(
      `JDownloader rechazó la solicitud en ${url} (status ${response.status}).`
    );
  }
};

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    jdBaseUrl: `http://${jdHost}:${jdPort}`
  });
});

app.post("/api/add-links", async (req, res) => {
  const {
    links: rawLinks,
    packageName = "",
    destinationFolder = "",
    autoStart = true
  } = req.body ?? {};

  if (typeof rawLinks !== "string" || !rawLinks.trim()) {
    return res.status(400).json({
      ok: false,
      message: "Debes pegar al menos un link."
    });
  }

  const links = splitLinks(rawLinks);

  if (!links.length) {
    return res.status(400).json({
      ok: false,
      message: "No se encontraron links válidos."
    });
  }

  const invalidLinks = links.filter((item) => !isSupportedLink(item));
  if (invalidLinks.length) {
    return res.status(400).json({
      ok: false,
      message:
        "Solo se aceptan links con protocolo http(s), ftp o magnet."
    });
  }

  try {
    try {
      await sendToEndpoint({
        endpoint: "flashgot",
        links,
        packageName: packageName.trim(),
        destinationFolder: destinationFolder.trim(),
        autoStart: Boolean(autoStart)
      });
    } catch {
      await sendToEndpoint({
        endpoint: "flash",
        links,
        packageName: packageName.trim(),
        destinationFolder: destinationFolder.trim(),
        autoStart: Boolean(autoStart)
      });
    }

    res.json({
      ok: true,
      message: `Se enviaron ${links.length} link(s) a JDownloader.`
    });
  } catch (error) {
    res.status(502).json({
      ok: false,
      message:
        `No pude conectar con JDownloader. Verifica que esté abierto y que la interfaz externa esté habilitada en ${jdHost}:${jdPort}.`,
      details: error instanceof Error ? error.message : "Error desconocido"
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(publicDir, "index.html"));
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Servidor listo en http://localhost:${port}`);
});
