<<<<<<< HEAD
# Abed Lahfidh — مساحة أدبية

منصة عربية باتجاه RTL للتعريف بالكاتب عبد الحفيظ، استكشاف أعمال موثقة، وتجربة مساعد محادثة يعتمد على مصادر الكتب عند إعدادها. المشروع لا يفترض تفاصيل سيرة أو عناوين منشورات؛ تُعرض البيانات بعد التحقق منها فقط.

## التقنية والمعمارية

- **View:** Angular 21 standalone components, Angular Router, HttpClient/RxJS, reactive forms, Bootstrap utilities, Lucide icons.
- **API:** Node.js ESM + Express 5 REST API، مقسمة إلى routes/controllers/services/models/middleware/config.
- **Database:** MongoDB + Mongoose (User, Book, Author, Conversation, KnowledgeChunk).
- **Security:** bcryptjs, JWT, Helmet, CORS allow-list, express-rate-limit, express-validator, upload size/type checks.
- **AI/RAG:** OpenAI chat and embeddings are optional backend-only integrations. Local development cosine similarity is an explicit fallback; Atlas mode requires a configured Atlas Vector Search index.

## Prerequisites

- Node.js 24 LTS and npm.
- MongoDB local service or MongoDB Atlas.
- An OpenAI API key only if you want embeddings and generated answers. Without it, the chatbot reports that AI is disabled and will not claim to answer from sources.

## Installation

From the repository root:

```powershell
npm run install:all
Copy-Item backend/.env.example backend/.env
```

Set a random `JWT_SECRET` of at least 32 characters in `backend/.env`. Set `MONGODB_URI` to your MongoDB instance. Add `OPENAI_API_KEY` only to the backend env file when using the AI integration. Never put secrets in Angular environment files.

## Run

```powershell
npm run dev
```

- Angular: `http://localhost:4200`
- Express: `http://localhost:3000`
- Health: `http://localhost:3000/api/health`

Run one side by itself with `npm run frontend` or `npm run backend`. Build and test with `npm run build` and `npm test`.

## Bootstrap the first administrator

Registration always creates a `user` role. To grant the first admin, use a trusted local MongoDB administrative shell after registering, and update that user's role to `admin`; never enable public admin registration. Example shell operation (replace the email):

```javascript
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

## API endpoints

All API results use `{ success, data }`; errors use `{ success: false, message }`.

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`, `PUT /api/auth/profile` (Bearer JWT)
- `GET /api/author`, `PUT /api/author` (admin for writes)
- `GET /api/books?page=1&limit=12&search=&category=`, `GET /api/books/:id`, `GET /api/books/:id/pdf` (PDF is served only while the book is published)
- Admin-only book CRUD: `POST /api/books`, `PUT /api/books/:id`, `DELETE /api/books/:id`; admin catalogue: `GET /api/books/admin/all`; upload a reader-shareable PDF with `POST /api/books/:id/pdf` (`pdf` multipart field)
- `POST /api/chat` with `{ message, sessionId }`; `GET /api/chat/history?sessionId=...`; `DELETE /api/chat/history/:sessionId`
- Admin: `GET /api/admin/statistics`, `GET /api/admin/users`, `PUT /api/admin/users/:id/role`
- Private AI knowledge: `POST /api/admin/knowledge/upload` (`pdf` + `bookId` multipart fields), `GET /api/admin/knowledge`, `DELETE /api/admin/knowledge/:id`. This extracts text and does not publish the uploaded file.
- Reader/admin support: `GET /api/support/mine`, `POST /api/support/mine/messages`; admin inbox: `GET /api/support`, `GET /api/support/:userId`, `POST /api/support/:userId/messages`; send a selected-user or all-reader message with `POST /api/support/broadcast`.
- `POST /api/contact`

The admin interface is at `/admin` for a signed-in account with the `admin` role. It supports adding books, uploading public PDFs, publishing/unpublishing books, writing print-ready letters, reading the full account directory, one-to-one conversations, and messages to selected readers or all readers. Users find their private conversation with the administrator on `/profile`. To make a PDF public, upload it in the **book PDF** section and publish its book; AI knowledge PDFs are separate and remain private.

## AI and retrieval setup

1. Configure `OPENAI_API_KEY`, `OPENAI_CHAT_MODEL`, and `OPENAI_EMBEDDING_MODEL` in `backend/.env`.
2. Sign in as an admin and create a verified book record.
3. Upload a PDF you have permission to process. Text-based PDFs are supported; scanned PDFs need OCR, which is not included.
4. If OpenAI credentials are absent, PDF text chunks are stored without embeddings and the chatbot does not claim to provide RAG answers.
5. Local mode uses a development cosine-similarity scan of stored vectors. Set `VECTOR_SEARCH_MODE=atlas` to use Atlas `$vectorSearch`, and create a vector index named `knowledge_embedding_index` (or configure `ATLAS_VECTOR_INDEX`) on `knowledgechunks.embedding`, with dimensions matching the model (1536 for `text-embedding-3-small`) and cosine similarity. Atlas Vector Search requires a compatible MongoDB Atlas deployment.

Retrieved source material is supplied as context; the model is instructed to answer in Arabic, avoid unsupported facts, and admit when evidence is missing. Source references come from stored book title/page metadata.

## Dependencies (purpose)

- `express`, `mongoose`: API server and MongoDB ODM.
- `dotenv`: local backend configuration.
- `cors`, `helmet`, `express-rate-limit`: browser-origin policy, HTTP headers, and abuse throttling.
- `bcryptjs`, `jsonwebtoken`: password hashing and signed authentication tokens.
- `express-validator`: request validation.
- `multer`: bounded PDF multipart upload.
- `pdf-parse`: text extraction from text-based PDFs.
- `openai`: optional backend chat and embedding client.
- Frontend `bootstrap`: grid and responsive helpers; custom styles define the theme.
- Frontend `@lucide/angular`: SVG icon components.
- Root `concurrently`: runs frontend and backend development processes together.

## Security and known limits

- Environment files, uploaded PDFs, dependency folders, and build output are ignored by Git.
- JWTs are stored in browser localStorage for this starter; production deployments should assess an HttpOnly secure cookie design and XSS protections.
- Public book PDFs are served only for published books; AI knowledge upload files are removed after extraction and their text chunks are stored. Uploads are size/type constrained. Production still needs malware scanning, storage lifecycle controls, and robust content-type inspection.
- Contact submissions are validated and accepted by the API but are not persisted or emailed yet; configure a delivery provider before treating the form as a real contact channel.
- Authentication, book CRUD, PDF processing, and chat history require MongoDB. AI/RAG generation also needs provider credentials; Atlas vector mode needs Atlas index setup.
- Registration cannot self-select the administrator role.
=======
# arabic-books
>>>>>>> 49726b5d54698874b7a0588029a32749f6ddaad5
