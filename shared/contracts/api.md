# API Contracts

This document outlines the API contracts between the Frontend (Tauri/React) and Backend (FastAPI). 
Since the backend runs locally on the same machine, all endpoints are prefixed with `http://localhost:8000/api/v1`.

## Project Endpoints

### 1. Create Project
**Endpoint:** `POST /projects`
**Request Body:** `Project` (partial, just title to start, or full)
**Response:** `Project`

### 2. Get Project
**Endpoint:** `GET /projects/{project_id}`
**Response:** `Project`

### 3. Update Project
**Endpoint:** `PUT /projects/{project_id}`
**Request Body:** `Project`
**Response:** `Project`

### 4. List Projects
**Endpoint:** `GET /projects`
**Response:** `List[Project]`

### 5. Delete Project
**Endpoint:** `DELETE /projects/{project_id}`
**Response:** `{"status": "success"}`

---

## Media Endpoints

### 1. Download Media (From URL)
**Endpoint:** `POST /media/download`
**Request Body:** 
```json
{
  "project_id": "string",
  "url": "string"
}
```
**Response:**
```json
{
  "source_path": "string",
  "type": "Video" 
}
```

### 2. Validate/Upload Media
**Endpoint:** `POST /media/upload`
*(Used if frontend copies a local file to project workspace and needs backend to validate it)*
**Request Body:** `multipart/form-data` or `{"path": "string"}`
**Response:** `Media`

---

## Export / Rendering Endpoints

### 1. Start Render
**Endpoint:** `POST /render/{project_id}`
**Request Body:** `Project`
**Response:** `{"job_id": "string", "status": "started"}`

### 2. Get Render Status
**Endpoint:** `GET /render/status/{job_id}`
**Response:** 
```json
{
  "job_id": "string",
  "progress": 45.0,
  "status": "processing",
  "message": "Generating subtitles..."
}
```

### 3. Get Render Output
**Endpoint:** `GET /render/output/{job_id}`
**Response:** File Download (`video/mp4`) or `{"output_path": "string"}`
