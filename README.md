# IMGmeta

A privacy-conscious image metadata inspector built with React, TypeScript, Vite, Express and ExifR.

## Features

- Drag-and-drop and file-picker image uploads.
- Client-side file checks with a 25 MB limit and clear validation errors.
- EXIF, TIFF, GPS, IPTC, XMP, ICC, JFIF and image-header metadata extraction.
- Camera make/model, lens, exposure, ISO, dimensions and capture date summaries.
- GPS coordinates with a Google Maps link when location tags exist.
- Searchable full metadata table and JSON report export.
- Responsive, keyboard-accessible interface with loading, error and empty states.
- Image bytes are processed in memory; there is no image archive or database.

## Stack

- React 18 + TypeScript + Vite
- Node.js + Express
- exifr for metadata parsing
- file-type for validating file signatures
- Multer memory storage for temporary uploads

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173  
API: http://localhost:4000

The Vite dev server proxies `/api` requests to the local Express API.

## Build

```bash
npm run build
npm run preview
```

## Deploy to Vercel

The Vite frontend is built as a static site and the Express API is exposed through the Vercel Node function at `api/index.ts`. The rewrite in `vercel.json` forwards `/api/*` requests to that function. Connect the repository to Vercel and use the default Vite build settings:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

## Upload and privacy limits

- Maximum upload size: 25 MB.
- One image per request.
- The server validates the detected file signature rather than trusting the filename or browser MIME type.
- Image bytes are processed in memory; there is no image archive or database.
- Metadata can be absent, removed or edited. EXIF is not proof of authenticity, device ownership or a person's location.
- GPS coordinates can be sensitive. Only upload images you are authorized to inspect, and treat extracted location data carefully.

## Supported formats

Common JPEG, PNG, WebP, GIF, TIFF, HEIC/HEIF, AVIF and BMP images, plus selected camera RAW formats when supported by the installed parser. Format support depends on the underlying decoder and metadata structure.
