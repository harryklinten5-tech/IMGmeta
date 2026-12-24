# IMGmeta

A privacy-conscious image metadata inspector. Upload an image to inspect embedded camera details, capture timestamps, GPS coordinates and other metadata.

## Features

- Drag-and-drop image upload and metadata inspection.
- Device make/model, lens, exposure, ISO, aperture and capture date when embedded.
- GPS latitude/longitude with a Google Maps link when location tags exist.
- Full parsed metadata view and JSON report export.
- Supports common formats and many camera RAW formats through the metadata parser.
- Uploads are held in memory and are not written to disk or stored in a database.

## Stack

- React + TypeScript + Vite
- Node.js + Express
- exifr for EXIF, GPS, IPTC and XMP parsing
- file-type for validating file signatures

## Requirements

- Node.js 20+
- npm

## Run locally

```bash
npm install
npm run dev
```

Frontend: http://localhost:5173  
API: http://localhost:4000

## Production build

```bash
npm run build
```

The API server is started separately with `npm run dev:server`. For production, deploy the Vite frontend and Express API as services and configure the frontend API base/proxy accordingly.

## Upload and privacy limits

- Maximum upload size: 25 MB.
- One image per request.
- Server validates the detected file signature rather than trusting the filename or browser MIME type.
- Image bytes are processed in memory; there is no image archive or database.
- Metadata can be absent, removed or edited. EXIF is not proof of authenticity, device ownership or a person's location.
- GPS coordinates can be sensitive. Only upload images you are authorized to inspect, and treat extracted location data carefully.

## Supported formats

Common JPEG, PNG, WebP, GIF, TIFF, HEIC/HEIF, AVIF and BMP images, plus selected camera RAW formats when supported by the installed parser. Format support depends on the underlying decoder and metadata structure.
