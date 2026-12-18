# BookBridge Project Overview

## 1. What is BookBridge?

BookBridge is a Digital Public Library and Book Exchange System. It allows users to find books, share physical books, exchange books with other users, and access eBooks.

## 2. Main user flow

1. Register or log in.
2. Browse or search for a book.
3. Open the book details.
4. Send an exchange request.
5. The owner accepts or rejects the request.
6. If accepted, the system supports OTP/QR verification during handover.
7. The exchange is completed.
8. A return can later be requested.
9. The return is verified using OTP/QR.
10. The book becomes available again.

## 3. Request withdrawal

A requester can withdraw a pending exchange request if they no longer want the book. The request becomes withdrawn and the book can become available again. The owner cannot accept a withdrawn request.

## 4. eBooks

The system has an eBook section. Users can upload supported PDF/EPUB files, and the application provides an online reading flow. Admin users can also manage eBooks.

## 5. Admin

The admin area provides project-level management features, including dashboard information and eBook administration.

## 6. Technical stack

- HTML, CSS and JavaScript
- JavaScript API/server functions
- PostgreSQL
- Hatchable file storage
- QRCode.js
- HTML5-QRCode
- Git/GitHub
- Hatchable deployment

## 7. Important project lesson

A development issue occurred with the OTP random-number implementation. The OTP generation was changed to a runtime-compatible JavaScript method. This showed the importance of testing the complete workflow in the actual deployment environment.
