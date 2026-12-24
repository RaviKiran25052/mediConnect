## 1. Install
- [PostgreSQL](https://www.postgresql.org/download/): keep **pgAdmin 4** selected, set password `87654321`, port `5432`
- [Python 3.10+](https://www.python.org/downloads/): tick **Add to PATH**
- [Node.js LTS](https://nodejs.org/)

## 2. Create the database
1. Open **pgAdmin 4**
2. **Servers → PostgreSQL**, enter `87654321`
3. Right-click **Databases → Create → Database**
4. Name it `mediconnect`, then **Save**

## 3. Backend (Windows)
```bash
cd backend
if not exist .env copy .env.example .env
notepad .env
```
In PowerShell, replace the second line with:
```powershell
if (!(Test-Path .env)) { cp .env.example .env }
```

Set this line, check your geocoding key, and save:
```env
DATABASE_URL=postgresql+psycopg2://postgres:87654321@localhost:5432/mediconnect
```

```bash
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 4. Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```

## 5. Open
- App: http://localhost:5173
- API docs: http://localhost:8000/docs

*Use a stronger password if you deploy this online.*
