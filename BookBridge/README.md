# BookBridge — Digital Public Library and Book Exchange System

BookBridge is a community-focused web application for discovering, sharing, exchanging, reading, and returning books. It combines a physical-book exchange workflow with an eBook module and admin controls.

## Live project

- **Live website:** https://digital-public-6k1p.hatchable.site
- **Admin area:** https://digital-public-6k1p.hatchable.site/admin.html
- **Repository:** https://github.com/Dineshs29/Git_lab/tree/master/BookBridge

## Main features

- User registration and login
- Physical book catalogue
- Search by title, author, and category
- Add/share physical books
- My Books and book deletion
- eBook catalogue
- User eBook upload for PDF/EPUB files
- Online eBook reading
- Exchange request workflow
- Owner accept/reject
- Requester withdrawal before acceptance
- Automatic book availability updates
- Exchange OTP verification
- QR-based exchange verification
- Return-book request and accept/reject workflow
- Return OTP/QR verification
- Admin dashboard and eBook management
- PostgreSQL database
- Responsive interface

## Complete exchange workflow

Browse → View Book → Send Request → Owner Accepts/Rejects → OTP/QR Verification → Exchange Completed → Return Request → Return Verification → Book Available Again

If a requester changes their mind before acceptance:

Pending Request → Withdraw → Book Available Again

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend/API | JavaScript server/API functions |
| Database | PostgreSQL |
| eBook storage | Hatchable file storage |
| QR generation | QRCode.js |
| QR scanning | HTML5-QRCode |
| Development | VS Code, Git/GitHub |
| Deployment | Hatchable |

## Project structure

```
BookBridge/
├── api/
│   ├── admin/
│   │   ├── dashboard.js
│   │   └── ebooks.js
│   ├── book.js
│   ├── books.js
│   ├── ebook-access.js
│   ├── ebook-requests.js
│   ├── ebooks.js
│   ├── profile.js
│   ├── requests.js
│   └── user/
│       └── ebooks.js
├── migrations/
│   ├── 001_books.sql
│   ├── 002_exchange_and_user_ebooks.sql
│   ├── 002_requests.sql
│   ├── 003_demo_books.sql
│   ├── 003_fix_user_id_types.sql
│   ├── 004_profiles.sql
│   └── return_book_workflow.sql
├── public/
│   ├── index.html
│   ├── login.html
│   ├── admin.html
│   ├── app.js
│   └── theme.css
├── docs/
│   ├── PROJECT_OVERVIEW.md
│   └── WORKFLOW.md
├── hatchable.toml
├── .gitignore
└── README.md
```

## Security and access control

- Protected actions require authentication.
- Only the owner of a book can accept or reject its exchange request.
- Only the requester can withdraw their own pending request.
- Processed or withdrawn requests cannot be accepted again.
- Exchange and return actions are limited to the relevant participants.
- Admin eBook operations require admin access.
- OTP/QR verification is linked to the relevant request.
- eBook uploads are restricted by supported file type and size.
- Secrets, passwords, private runtime data, and live database records are not stored in this public repository.

## Important debugging fix

The project encountered the error "crypto.randomInt is not a function". The OTP implementation was changed to a JavaScript-compatible six-digit random-number method so it works in the project runtime.

## Testing

The project was tested for registration/login, book addition, search/view, eBook upload, exchange requests, accept/reject, withdrawal, OTP/QR verification, return workflow, admin functions, unauthorized actions, and responsive UI.

## Team

- **Dinesh S** — 1GD25CI033
- **Ganesh Srivathsa L K** — 1GD25CI037
- **Datta Suraj G S** — 1GD25CI028
- **Keshav Naidu S K** — 1GD25CI052

**Course:** Community Project (1BCP308)  
**Academic Year:** 2026–2027  
**Guide:** Prof. Saptaparni Chatterjee, Assistant Professor, CSE(AI&ML)

## Repository note

This repository is intended for the project source code and documentation. Runtime database records, user accounts, passwords, private uploaded eBooks, and deployment secrets are intentionally excluded.
