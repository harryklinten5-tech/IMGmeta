import app from './app';
const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => console.log(`IMGmeta API listening on http://localhost:${PORT}`));
