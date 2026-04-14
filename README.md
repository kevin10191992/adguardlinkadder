# Link Adder para JDownloader (mobile-first)
SPA simple para enviar links a JDownloader desde tu celular, usando un backend local en Node.js.

## Requisitos
- Node.js 18+
- JDownloader abierto en tu PC
- Interfaz externa/API habilitada en JDownloader (`127.0.0.1:3128`)

## Instalación
1. Instala dependencias:
   - `npm install`
2. (Opcional) Crea `.env` basado en `.env.example`.
3. Inicia la app:
   - `npm run dev`
   - o `npm start`

## Uso desde el celular
1. Asegúrate de que tu celular y tu PC estén en la misma red Wi-Fi.
2. Averigua la IP local de tu PC (por ejemplo `192.168.1.50`).
3. Abre en tu celular:
   - `http://TU_IP_LOCAL:8787`
4. Pega links (uno por línea) y toca **Enviar a JDownloader**.

## Endpoints del backend
- `GET /api/health` — estado del servidor.
- `POST /api/add-links` — envía links a JDownloader.

Payload de ejemplo:
```json
{
  "links": "https://example.com/file1.zip\nhttps://example.com/file2.zip",
  "packageName": "Mi paquete",
  "destinationFolder": "D:\\Descargas\\Pendientes",
  "autoStart": true
}
```

## Notas
- El backend intenta primero `/flashgot` y, si falla, usa `/flash/add`.
- Si no conecta con JDownloader, revisa firewall/antivirus y que JD esté abierto.
