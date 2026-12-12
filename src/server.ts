import { createApp } from './app.js';
import { createDb } from './db.js';

createApp(createDb()).listen(3000,()=> console.log("API on http://localhost:3000"));