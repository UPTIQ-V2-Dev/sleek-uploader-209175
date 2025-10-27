# Frontend Implementation Plan

**Minimal File Upload App - React 19 + Vite + Shadcn + Tailwind v4**

## Tech Stack Overview

- **React 19** with TypeScript
- **Vite** for build tooling
- **Shadcn/ui** components (already configured)
- **Tailwind CSS v4** for styling
- **React Hook Form** + **Zod** for form validation
- **Axios** + **TanStack Query** for API calls

## Page Structure

### 1. Authentication Pages

#### Login Page (`src/pages/LoginPage.tsx`)

- User authentication with email/password
- Form validation using React Hook Form + Zod
- Integration with existing auth service
- Redirect to main app after successful login
- Link to registration page

#### Signup Page (`src/pages/SignupPage.tsx`)

- User registration with email/password/name
- Form validation using React Hook Form + Zod
- Integration with existing auth service
- Redirect to login page after successful registration

### 2. Main Upload Page (`src/pages/UploadPage.tsx`)

**Components needed:**

- `FileDropzone` - Drag & drop area with file selection
- `FilePreview` - Shows selected file details
- `UploadProgress` - Progress bar during upload
- `UploadSuccess` - Success state with download/share options

**Utils:**

- `src/utils/fileValidation.ts` - Validate file type/size (<5MB, image/PDF only)
- `src/utils/filePreview.ts` - Generate thumbnails for images

**Types:**

- `src/types/upload.ts` - File upload interfaces and types

**API Endpoints:**

- `POST /api/upload` - Upload file
- `GET /api/file/:id` - Retrieve uploaded file

### 3. Authentication API Endpoints

- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `POST /auth/refresh-tokens` - Refresh access token
- `POST /auth/logout` - User logout

## Core Components

### 2. Layout Components

- `src/components/layout/AppLayout.tsx` - Main app wrapper
- `src/components/ui/toast.tsx` - For upload notifications (using existing Sonner)

### 3. Upload Components

- `src/components/upload/FileDropzone.tsx` - Main file upload area
- `src/components/upload/FilePreview.tsx` - File preview card
- `src/components/upload/UploadProgress.tsx` - Progress indicator
- `src/components/upload/FileTypeIcon.tsx` - Icons for different file types

### 4. Shared UI Components (Already Available)

- `Button`, `Card`, `Progress`, `Alert` from shadcn/ui
- `Dialog` for error states

## Services & Hooks

### 5. API Services

- `src/services/uploadService.ts` - File upload API calls
- `src/hooks/useFileUpload.ts` - Custom hook for upload logic

### 6. Custom Hooks

- `src/hooks/useDropzone.ts` - Drag & drop functionality
- `src/hooks/useFileValidation.ts` - File validation logic

## Implementation Phases

### Phase 1: Core Upload UI

1. Create basic file dropzone component
2. Implement file validation (type & size)
3. Add file preview functionality
4. Style with Tailwind v4 for modern look

### Phase 2: Upload Logic

1. Integrate file upload service
2. Add progress tracking
3. Implement error handling
4. Add success states

### Phase 3: Polish & UX

1. Add smooth animations
2. Implement toast notifications
3. Add responsive design
4. Final UI polish

## File Structure

```
src/
├── components/
│   ├── layout/
│   │   └── AppLayout.tsx
│   └── upload/
│       ├── FileDropzone.tsx
│       ├── FilePreview.tsx
│       ├── UploadProgress.tsx
│       └── FileTypeIcon.tsx
├── hooks/
│   ├── useFileUpload.ts
│   ├── useDropzone.ts
│   └── useFileValidation.ts
├── pages/
│   ├── LoginPage.tsx
│   ├── SignupPage.tsx
│   └── UploadPage.tsx
├── services/
│   └── uploadService.ts
├── types/
│   └── upload.ts
├── utils/
│   ├── fileValidation.ts
│   └── filePreview.ts
└── App.tsx (updated)
```

## Key Features

- **Drag & drop** file upload
- **File type validation** (images & PDFs only)
- **Size limit** enforcement (<5MB)
- **Progress tracking** during upload
- **Modern UI** with smooth animations
- **Mobile responsive** design
- **Error handling** with user-friendly messages
- **Success state** with file details

## Styling Approach

- Minimal, clean design using Tailwind v4
- Subtle animations and transitions
- Focus on usability and accessibility
- Consistent with shadcn/ui design system
