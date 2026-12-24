# IMGmeta

A browser-based image metadata inspector built with React, TypeScript, Vite and [exifr](https://github.com/MikeKovarik/exifr).

## Features

- Drag-and-drop and file-picker image selection.
- Client-side file validation with a 25 MB limit.
- EXIF, TIFF, GPS, IPTC, XMP, ICC, JFIF and image-header metadata extraction where present.
- Camera make/model, lens, exposure, ISO, dimensions and capture-date summaries.
- GPS coordinates with a Google Maps link when location tags exist.
- Searchable full metadata table and JSON report export.
- Responsive interface with loading, validation-error and empty-metadata states.
- All image parsing happens locally in the browser. No upload API, database or image archive.

## Stack

- React 18 + TypeScript + Vite
- exifr for browser-side metadata parsing
- Lucide React for icons

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Build and preview

```bash
npm run build
npm run preview
```

## Deploy to Vercel

Connect this repository to Vercel with the Vite framework preset:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`
- No environment variables or backend service are required.

## File handling and privacy

- Maximum file size: 25 MB.
- One image is analyzed at a time.
- Image bytes are read in the browser and are not sent to an application server.
- The browser may create a temporary local object URL for image preview; it is released when the selection changes or the report is reset.
- Metadata can be absent, stripped or edited. EXIF is not proof of authenticity, device ownership, capture time or a person's location.
- GPS coordinates can be sensitive. Treat extracted location data carefully.

## Supported formats

JPEG, PNG, WebP, GIF, TIFF, HEIC/HEIF, AVIF, BMP and selected TIFF-based camera RAW formats (including DNG, CR2, NEF and ARW) when supported by the installed exifr parser. Browser preview availability is narrower than metadata parsing and depends on the browser's image decoder.
