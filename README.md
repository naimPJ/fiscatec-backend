# Fiscatec Backend

Backend server za Fiscatec aplikaciju izrađen koristeći Node.js i Express.js.

## Preduslovi

- Node.js (v14 ili noviji)
- npm (v6 ili noviji)

## Instalacija

1. Klonirajte repozitorij:
\`\`\`bash
git clone [url-repozitorija]
cd fiscatec-backend
\`\`\`

2. Instalirajte dependencije:
\`\`\`bash
npm install
\`\`\`

3. Kreirajte .env fajl:
\`\`\`bash
cp .env.example .env
\`\`\`

## Pokretanje aplikacije

### Development mode
\`\`\`bash
npm run dev
\`\`\`

### Production mode
\`\`\`bash
npm start
\`\`\`

## Struktura projekta

\`\`\`
fiscatec-backend/
├── src/
│   ├── index.js          # Entry point
│   ├── routes/           # API rute
│   ├── controllers/      # Kontroleri
│   ├── models/           # Modeli
│   ├── middleware/       # Middleware funkcije
│   └── utils/            # Pomoćne funkcije
├── .env.example          # Primjer environment varijabli
├── .gitignore           # Git ignore fajl
├── package.json         # NPM konfiguracija
└── README.md            # Dokumentacija
\`\`\`

## API Endpoints

- \`GET /api/health\`: Provjera statusa servera

## Testiranje

Za pokretanje testova:
\`\`\`bash
npm test
\`\`\`
