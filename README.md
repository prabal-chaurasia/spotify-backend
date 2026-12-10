# 🎵 Spotify Backend

A backend API for a music streaming app. Artists can upload songs and create albums. Users can browse songs and albums.

Built with **Node.js, Express 5, MongoDB (Mongoose 9), JWT Authentication and ImageKit** for cloud audio storage.

---

## 📌 Table of Contents

1. [Features](#-features)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [What You Need Before Starting](#-what-you-need-before-starting)
5. [Setup Guide (Step by Step)](#-setup-guide-step-by-step)
6. [Environment Variables](#-environment-variables)
7. [API Endpoints](#-api-endpoints)
8. [How to Test in Postman](#-how-to-test-in-postman)
9. [Common Errors and Fixes](#-common-errors-and-fixes)
10. [Contributing](#-contributing)
11. [License](#-license)

---

## ✨ Features

- **Register / Login / Logout** with JWT token saved in a cookie
- **Two roles:** `user` and `artist`, each with different access
- **Password hashing** using bcryptjs (passwords are never saved as plain text)
- **Audio upload** using Multer and ImageKit. The song link (URI) is saved in the database
- **Albums:** artists group their songs into albums
- **Browse:** users can see all songs, all albums, and one album with its full song list

---

## 🛠️ Tech Stack

| Purpose | Tool |
|---|---|
| Runtime | Node.js (v20.19 or higher) |
| Framework | Express.js (^5.3.0) |
| Database | MongoDB with Mongoose (^9.13.3) |
| Authentication | jsonwebtoken, cookie-parser, bcryptjs |
| File upload | multer (^2.5.0) |
| Cloud storage | @imagekit/nodejs (^7.15.0) |
| Environment variables | dotenv |
| Dev tool | nodemon |

---

## 📁 Project Structure

```
Spotify_Backend/
├── src/
│   ├── controllers/
│   │   ├── auth.controller.js      # register, login, logout
│   │   └── music.controller.js     # upload song, create album, fetch songs/albums
│   ├── db/
│   │   └── db.js                   # MongoDB connection
│   ├── middlewares/
│   │   └── auth.middleware.js      # JWT check + role check (authUser, authArtist)
│   ├── models/
│   │   ├── album.model.js          # Album schema
│   │   ├── music.model.js          # Song schema
│   │   └── user.model.js           # User / Artist schema
│   ├── routes/
│   │   ├── auth.routes.js          # /api/auth routes
│   │   └── music.routes.js         # /api/music routes
│   ├── services/
│   │   └── storage.services.js     # ImageKit upload code
│   └── app.js                      # Express setup and routes
├── .env.example                    # Template for environment variables
├── .gitignore
├── package.json
├── README.md
└── server.js                       # Entry point (starts the server)
```

---

## ✅ What You Need Before Starting

Install or create these first:

| Requirement | Why | Link |
|---|---|---|
| **Node.js v20.19 or higher** | To run the project | https://nodejs.org |
| **MongoDB** (local) or a **MongoDB Atlas** account | Database | https://www.mongodb.com |
| **ImageKit account** | To store uploaded songs | https://imagekit.io |
| **Postman** | To test the APIs | https://www.postman.com |
| **Git** | To clone the project | https://git-scm.com |

Check your Node version:

```bash
node -v
```

---

## 🚀 Setup Guide (Step by Step)

### Step 1: Clone the project

```bash
git clone https://github.com/prabal-chaurasia/Spotify_Backend.git
cd Spotify_Backend
```

### Step 2: Install all packages

```bash
npm install
```

This installs everything listed in `package.json`.

> **Starting from scratch?** Install the packages one by one instead:
>
> ```bash
> npm init -y
> npm install express mongoose jsonwebtoken bcryptjs cookie-parser multer @imagekit/nodejs dotenv
> npm install -D nodemon
> ```

### Step 3: Create the `.env` file

Copy the example file:

```bash
# Mac / Linux
cp .env.example .env

# Windows (Command Prompt)
copy .env.example .env
```

Now open `.env` and fill in your values (see the next section).

### Step 4: Start the server

```bash
# Development (auto-restarts when you save a file)
npm run dev

# Production
npm start
```

If everything is correct, your terminal shows:

```
App is listening on port 3000
Connected to DB
```

The API runs at **http://localhost:3000**

### Scripts in `package.json`

```json
"scripts": {
  "start": "node server.js",
  "dev": "npx nodemon server.js"
}
```

---

## 🔐 Environment Variables

Create a `.env` file in the **root folder** with these 3 values:

| Variable | What it is | Example |
|---|---|---|
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/spotify` |
| `JWT_SECRET` | Any long secret text used to sign tokens | `your_super_secret_jwt_key` |
| `IMAGEKIT_PRIVATE_KEY` | Private key from ImageKit dashboard | `private_xxxxxxxxxxxx` |

Example `.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/spotify
JWT_SECRET=your_super_secret_jwt_key
IMAGEKIT_PRIVATE_KEY=private_xxxxxxxxxxxx
```

**Where to find the ImageKit key:** ImageKit Dashboard → Developer Options → API Keys → copy the **Private Key**.

> ⚠️ Never upload your `.env` file to GitHub. It is already listed in `.gitignore`.

---

## 📡 API Endpoints

### Quick Summary

| Method | Endpoint | Access | What it does |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a user or artist |
| POST | `/api/auth/login` | Public | Login and get token cookie |
| POST | `/api/auth/logout` | Anyone | Clear the token cookie |
| POST | `/api/music/upload` | Artist only | Upload a song |
| POST | `/api/music/album` | Artist only | Create an album |
| GET | `/api/music/` | User | Get all songs |
| GET | `/api/music/albums` | User | Get all albums |
| GET | `/api/music/albums/:albumId` | User | Get one album with its songs |

> All `/api/music` routes need a valid token cookie. You get it from **register** or **login**.

---

### 🔑 Authentication (`/api/auth`)

#### 1. Register

`POST /api/auth/register`

Body (JSON):

```json
{
  "username": "arijit_singh",
  "email": "arijit@example.com",
  "password": "StrongPassword123",
  "role": "artist"
}
```

- `role` can be `"user"` or `"artist"`. If you skip it, it becomes `"user"`.
- **Response (201):** sets the `token` cookie and returns the created user.

#### 2. Login

`POST /api/auth/login`

Body (JSON):

```json
{
  "email": "arijit@example.com",
  "password": "StrongPassword123"
}
```

- You can use `username` or `email` with the password.
- **Response (200):** sets the `token` cookie and returns user details.

#### 3. Logout

`POST /api/auth/logout`

- **Response (200):** clears the cookie.

```json
{ "message": "User logged out successfully" }
```

---

### 🎶 Music and Albums (`/api/music`)

#### 4. Upload a Song (Artist only)

`POST /api/music/upload`

Body type: **form-data**

| Key | Type | Value |
|---|---|---|
| `title` | Text | Song name |
| `music` | **File** | Audio file |

**Response (201):**

```json
{
  "message": "Music created successfully",
  "music": {
    "id": "65f1a2b3c4d5e6f7a8b9c0d1",
    "uri": "https://ik.imagekit.io/your_id/spotify/music/music1710000000",
    "title": "Tum Hi Ho",
    "artist": "65f1a2b3c4d5e6f7a8b9c0d0"
  }
}
```

Save the song `id`. You need it to create an album.

#### 5. Create an Album (Artist only)

`POST /api/music/album`

Body type: **raw → JSON**

```json
{
  "title": "Aashiqui 2",
  "musics": [
    "65f1a2b3c4d5e6f7a8b9c0d1",
    "65f1a2b3c4d5e6f7a8b9c0d2"
  ]
}
```

- `musics` is a list of **song ids** (not the artist id).
- **Response (201):** returns the created album.

#### 6. Get All Songs (User)

`GET /api/music/`

Returns songs with artist details.

#### 7. Get All Albums (User)

`GET /api/music/albums`

Returns a list of albums with the artist's `username` and `email`.

#### 8. Get One Album (User)

`GET /api/music/albums/:albumId`

Returns the album with artist details and the full list of songs.

---

## 🧪 How to Test in Postman

1. **Register** an artist (`POST /api/auth/register`) with `"role": "artist"`. The cookie is saved automatically.
2. **Upload a song** (`POST /api/music/upload`):
   - Body → **form-data**
   - Key `title` → type **Text**
   - Key `music` → change the type to **File** and select an audio file
3. Copy the `id` from the response.
4. **Create an album** (`POST /api/music/album`) with the song id in `musics`.
5. **Register or login as a user** (role `user`) and call the `GET` routes to see songs and albums.

> Postman stores cookies, so you do not have to send the token manually. Login again if the token expires or when you switch between artist and user.

---

## 🧯 Common Errors and Fixes

| Error | Reason | Fix |
|---|---|---|
| `No file uploaded` | Multer did not receive the file | Use **form-data**, key name exactly `music`, and set type to **File** |
| `uploadFile is not a function` | Import and export do not match | The service uses `module.exports = uploadFile`, so import it as `const uploadFile = require(...)` (no curly braces) |
| `Path 'uri' is required` | ImageKit returns `url`, not `uri` | Save `result.url` in the `uri` field |
| `401 Unauthorized` | No token or wrong role | Login again and use an account with the correct role |
| Album shows `musics: []` | Song ids were not sent when creating the album | Send the body key as `musics` with an array of song ids |
| `artist: null` in populate | Model `ref` name does not match | `ref` must be the same as the name used in `mongoose.model("...")` |
| Cannot rename or delete folder (EPERM) | Folder is locked by the server, VS Code or OneDrive | Stop the server, close VS Code, pause OneDrive and try again |

---

## 🤝 Contributing

1. Fork the repository
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.
