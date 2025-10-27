# API Specification

This document provides a comprehensive API specification for the backend system with required database model definitions.

## Database Models

### Prisma Schema

```prisma
model User {
  id              Int      @id @default(autoincrement())
  email           String   @unique
  name            String?
  password        String
  role            String   @default("USER") // USER, ADMIN
  isEmailVerified Boolean  @default(false)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  tokens          Token[]
  uploads         Upload[]
}

model Token {
  id          Int       @id @default(autoincrement())
  token       String
  type        String    // ACCESS, REFRESH, RESET_PASSWORD, VERIFY_EMAIL
  expires     DateTime
  blacklisted Boolean   @default(false)
  createdAt   DateTime  @default(now())
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId      Int
}

model Upload {
  id           String   @id @default(cuid())
  filename     String
  originalName String
  size         Int
  mimeType     String
  url          String
  uploadedAt   DateTime @default(now())
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId       Int
}
```

## Authentication Endpoints

---

EP: POST /auth/register
DESC: Register a new user account.
IN: body:{name:str!, email:str!, password:str!}
OUT: 201:{user:obj{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}, tokens:obj{access:obj{token:str, expires:str}, refresh:obj{token:str, expires:str}}}
ERR: {"400":"Invalid input or email already exists", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/register -H "Content-Type: application/json" -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
EX_RES_201: {"user":{"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-27T12:00:00Z","updatedAt":"2025-10-27T12:00:00Z"},"tokens":{"access":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-27T12:15:00Z"},"refresh":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-11-03T12:00:00Z"}}}

---

EP: POST /auth/login
DESC: Login with email and password.
IN: body:{email:str!, password:str!}
OUT: 200:{user:obj{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}, tokens:obj{access:obj{token:str, expires:str}, refresh:obj{token:str, expires:str}}}
ERR: {"400":"Invalid input", "401":"Invalid email or password", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/login -H "Content-Type: application/json" -d '{"email":"john@example.com","password":"password123"}'
EX_RES_200: {"user":{"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-27T12:00:00Z","updatedAt":"2025-10-27T12:00:00Z"},"tokens":{"access":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-27T12:15:00Z"},"refresh":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-11-03T12:00:00Z"}}}

---

EP: POST /auth/logout
DESC: Logout and blacklist refresh token.
IN: body:{refreshToken:str!}
OUT: 204:{}
ERR: {"400":"Missing refresh token", "404":"Token not found", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/logout -H "Content-Type: application/json" -d '{"refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
EX_RES_204: {}

---

EP: POST /auth/refresh-tokens
DESC: Refresh access and refresh tokens.
IN: body:{refreshToken:str!}
OUT: 200:{access:obj{token:str, expires:str}, refresh:obj{token:str, expires:str}}
ERR: {"400":"Missing refresh token", "401":"Invalid refresh token", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/refresh-tokens -H "Content-Type: application/json" -d '{"refreshToken":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."}'
EX_RES_200: {"access":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-10-27T12:15:00Z"},"refresh":{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","expires":"2025-11-03T12:00:00Z"}}

---

EP: POST /auth/forgot-password
DESC: Send password reset email.
IN: body:{email:str!}
OUT: 204:{}
ERR: {"400":"Invalid email", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/forgot-password -H "Content-Type: application/json" -d '{"email":"john@example.com"}'
EX_RES_204: {}

---

EP: POST /auth/reset-password
DESC: Reset password using reset token.
IN: query:{token:str!}, body:{password:str!}
OUT: 204:{}
ERR: {"400":"Invalid input", "401":"Invalid or expired token", "500":"Internal server error"}
EX_REQ: curl -X POST '/auth/reset-password?token=reset_token_here' -H "Content-Type: application/json" -d '{"password":"newpassword123"}'
EX_RES_204: {}

---

EP: POST /auth/send-verification-email
DESC: Send email verification link.
IN: headers:{Authorization:str!}
OUT: 204:{}
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X POST /auth/send-verification-email -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
EX_RES_204: {}

---

EP: POST /auth/verify-email
DESC: Verify email address using verification token.
IN: query:{token:str!}
OUT: 204:{}
ERR: {"400":"Missing token", "401":"Invalid or expired token", "500":"Internal server error"}
EX_REQ: curl -X POST '/auth/verify-email?token=verification_token_here'
EX_RES_204: {}

## User Management Endpoints

---

EP: POST /users
DESC: Create a new user (Admin only).
IN: headers:{Authorization:str!}, body:{name:str!, email:str!, password:str!, role:str!}
OUT: 201:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}
ERR: {"400":"Invalid input or email already exists", "401":"Unauthorized", "403":"Forbidden - Admin access required", "500":"Internal server error"}
EX_REQ: curl -X POST /users -H "Authorization: Bearer admin_token" -H "Content-Type: application/json" -d '{"name":"Jane Doe","email":"jane@example.com","password":"password123","role":"USER"}'
EX_RES_201: {"id":2,"email":"jane@example.com","name":"Jane Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-27T12:00:00Z","updatedAt":"2025-10-27T12:00:00Z"}

---

EP: GET /users
DESC: Get paginated list of users with filtering.
IN: headers:{Authorization:str!}, query:{name:str, role:str, sortBy:str, limit:int, page:int}
OUT: 200:{results:arr[obj], page:int, limit:int, totalPages:int, totalResults:int}
ERR: {"401":"Unauthorized", "403":"Forbidden - Admin access required", "500":"Internal server error"}
EX_REQ: curl -X GET '/users?page=1&limit=10&role=USER' -H "Authorization: Bearer admin_token"
EX_RES_200: {"results":[{"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-27T12:00:00Z","updatedAt":"2025-10-27T12:00:00Z"}],"page":1,"limit":10,"totalPages":1,"totalResults":1}

---

EP: GET /users/:userId
DESC: Get user by ID.
IN: headers:{Authorization:str!}, params:{userId:int!}
OUT: 200:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}
ERR: {"401":"Unauthorized", "403":"Forbidden", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X GET /users/1 -H "Authorization: Bearer token"
EX_RES_200: {"id":1,"email":"john@example.com","name":"John Doe","role":"USER","isEmailVerified":false,"createdAt":"2025-10-27T12:00:00Z","updatedAt":"2025-10-27T12:00:00Z"}

---

EP: PATCH /users/:userId
DESC: Update user information.
IN: headers:{Authorization:str!}, params:{userId:int!}, body:{name:str, email:str, password:str}
OUT: 200:{id:int, email:str, name:str, role:str, isEmailVerified:bool, createdAt:str, updatedAt:str}
ERR: {"400":"Invalid input or email already exists", "401":"Unauthorized", "403":"Forbidden", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X PATCH /users/1 -H "Authorization: Bearer token" -H "Content-Type: application/json" -d '{"name":"John Smith"}'
EX_RES_200: {"id":1,"email":"john@example.com","name":"John Smith","role":"USER","isEmailVerified":false,"createdAt":"2025-10-27T12:00:00Z","updatedAt":"2025-10-27T12:01:00Z"}

---

EP: DELETE /users/:userId
DESC: Delete user account.
IN: headers:{Authorization:str!}, params:{userId:int!}
OUT: 204:{}
ERR: {"401":"Unauthorized", "403":"Forbidden", "404":"User not found", "500":"Internal server error"}
EX_REQ: curl -X DELETE /users/1 -H "Authorization: Bearer token"
EX_RES_204: {}

## File Upload Endpoints

---

EP: POST /api/upload
DESC: Upload a file to cloud storage.
IN: headers:{Authorization:str!, Content-Type:str!}, body:{file:file!}
OUT: 201:{id:str, filename:str, originalName:str, size:int, mimeType:str, url:str, uploadedAt:str}
ERR: {"400":"Invalid file or file too large", "401":"Unauthorized", "413":"File size exceeds limit", "415":"Unsupported file type", "500":"Internal server error"}
EX_REQ: curl -X POST /api/upload -H "Authorization: Bearer token" -F "file=@document.pdf"
EX_RES_201: {"id":"upload_cuid123","filename":"document-processed-123.pdf","originalName":"document.pdf","size":2048576,"mimeType":"application/pdf","url":"/api/files/upload_cuid123","uploadedAt":"2025-10-27T12:00:00Z"}

---

EP: GET /api/file/:fileId
DESC: Get file metadata and download URL.
IN: headers:{Authorization:str!}, params:{fileId:str!}
OUT: 200:{id:str, filename:str, originalName:str, size:int, mimeType:str, url:str, uploadedAt:str}
ERR: {"401":"Unauthorized", "403":"Forbidden", "404":"File not found", "500":"Internal server error"}
EX_REQ: curl -X GET /api/file/upload_cuid123 -H "Authorization: Bearer token"
EX_RES_200: {"id":"upload_cuid123","filename":"document-processed-123.pdf","originalName":"document.pdf","size":2048576,"mimeType":"application/pdf","url":"/api/files/upload_cuid123","uploadedAt":"2025-10-27T12:00:00Z"}

## MCP (Model Context Protocol) Endpoints

---

EP: POST /mcp
DESC: Execute MCP protocol request.
IN: headers:{Authorization:str!}, body:{method:str!, params:obj}
OUT: 200:{result:obj}
ERR: {"400":"Invalid MCP request", "401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X POST /mcp -H "Authorization: Bearer mcp_token" -H "Content-Type: application/json" -d '{"method":"tools/list","params":{}}'
EX_RES_200: {"result":{"tools":[{"name":"user_tool","description":"User management tool"}]}}

---

EP: GET /mcp
DESC: Get MCP server capabilities.
IN: headers:{Authorization:str!}
OUT: 200:{capabilities:obj}
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X GET /mcp -H "Authorization: Bearer mcp_token"
EX_RES_200: {"capabilities":{"tools":{"listChanged":true},"resources":{"listChanged":true}}}

---

EP: DELETE /mcp
DESC: Terminate MCP session.
IN: headers:{Authorization:str!}
OUT: 204:{}
ERR: {"401":"Unauthorized", "500":"Internal server error"}
EX_REQ: curl -X DELETE /mcp -H "Authorization: Bearer mcp_token"
EX_RES_204: {}

## File Validation Constants

### Allowed File Types
- `image/jpeg`
- `image/jpg` 
- `image/png`
- `image/gif`
- `image/webp`
- `application/pdf`

### File Size Limits
- Maximum file size: 5MB (5,242,880 bytes)

## Authentication Notes

- All authenticated endpoints require `Authorization: Bearer <token>` header
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days  
- Admin role required for user management operations
- MCP endpoints require special MCP authentication
- File upload endpoints support multipart/form-data content type