# 🚀 SiteDrop

### Deploy your website. Get a link. Share it with the world.

**SiteDrop** is a lightweight website deployment platform that lets users upload their website files and publish them using **Amazon S3 and CloudFront** — without manually configuring hosting infrastructure.


---

## ✨ Features

- 📁 **Folder Upload** — Upload complete website folders containing HTML, CSS, JavaScript, and images.
- ☁️ **Cloud Hosting** — Store website files securely in Amazon S3.
- ⚡ **Global Delivery** — Serve deployed websites through Amazon CloudFront.
- 🔗 **Instant Deployment URL** — Receive a live URL after a successful upload.
- 🛡️ **File Validation** — Validate file types, file paths, file sizes, and required `index.html`.
- 🆔 **Unique Deployments** — Each uploaded website gets its own unique identifier.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| Node.js | Backend runtime |
| Express.js | API server |
| Multer | File upload handling |
| Amazon S3 | Website file storage |
| Amazon CloudFront | Content delivery |
| AWS IAM | Access permissions |


---

## 🏗️ Architecture

```text
                 USER
                   |
                   v
             React Frontend
                   |
                   v
           Node.js + Express API
                   |
                   v
             File Validation
                   |
                   v
               Amazon S3
             (File Storage)
                   |
                   v
           Amazon CloudFront
             (Deployment URL)
                   |
                   v
              Website URL
                   |
                   v
                  USER
```

---

## ⚙️ How It Works

1. The user selects a website folder.
2. SiteDrop validates the uploaded files.
3. The backend generates a unique deployment ID.
4. Website files are uploaded to Amazon S3 under that ID.
5. CloudFront serves the uploaded website.
6. SiteDrop generates the deployment URL.
7. The generated URL is returned to the user.

---

## 📂 Supported File Types

| Extension | Content Type |
|---|---|
| `.html` | `text/html` |
| `.css` | `text/css` |
| `.js` | `application/javascript` |
| `.png` | `image/png` |
| `.jpg` | `image/jpeg` |
| `.jpeg` | `image/jpeg` |

**Current upload limits:**
- Maximum file size: 5 MB per file
- Maximum files per upload: 50
- Required entry file: `index.html` at the website root

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/arpansinha7/SiteDrop.git
cd SiteDrop
```

### 2. Install dependencies

Install dependencies in both the frontend and backend directories.

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the backend directory:

```env
PORT=port-number

AWS_REGION=your-aws-region
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key

S3_BUCKET_NAME=your-s3-bucket-name
CLOUDFRONT_DOMAIN=your-cloudfront-domain
```

Create a frontend `.env` file:

```env
VITE_API_URL=http://localhost:<backend-port-number>
```

### 4. Start the backend

```bash
npm run dev
```

### 5. Start the frontend

```bash
npm run dev
```

Open the local frontend URL provided by Vite.

---

## ☁️ AWS Configuration

SiteDrop uses:

- **Amazon S3:** Stores uploaded website files.
- **Amazon CloudFront:** Delivers website content.
- **Origin Access Control (OAC):** Allows CloudFront to access the private S3 bucket.
- **AWS IAM:** Grants the backend the necessary S3 upload permissions.

The S3 bucket should remain private, with public access blocked. Configure the bucket policy to allow the CloudFront distribution to read objects.

---

## 🔐 Security

- S3 Block Public Access remains enabled.
- CloudFront accesses S3 through Origin Access Control.
- File extensions are validated.
- File paths are checked before uploading.
- Upload size and file-count limits are enforced.
- AWS credentials are stored in environment variables.

---

## 🔮 Future Improvements

- [ ] User authentication
- [ ] Website deployment dashboard
- [ ] Deployment history
- [ ] Website deletion
- [ ] Website redeployment and updates
- [ ] Custom domain support
- [ ] Improved upload progress tracking

---

## 🤝 Contributing

Contributions are always welcome! If you'd like to improve SiteDrop, feel free to fork the repository, make your changes, and submit a pull request. Every contribution is appreciated! ❤️

---

**Built with curiosity, code, and AWS. ❤️**

---

⭐ If you like this project, consider giving the repository a star!