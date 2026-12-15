import app from './app.js';
import { initDB } from './config/db.js';

const PORT = process.env.PORT || 3000;
await initDB();
app.listen(PORT, () => console.log(`INAAYA WORLD shop running: http://localhost:${PORT}`));
