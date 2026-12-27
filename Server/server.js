import express from "express";
import cors from "cors";
import dotenv from "dotenv/config";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());


const s3 = new S3Client({
  region: process.env.AWS_REGION
});


const upload = multer({
  storage: multer.memoryStorage(),
  preservePath: true,
  limits:{
    fileSize: 5*1024*1024,
    files: 50
  }
});


const allowedTypes = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};


function getSafeFilePath(originalname) 
{
  const normalized = originalname.replace(/\\/g, "/");
  const parts = normalized.split("/");

  if(normalized.startsWith("/") || 
  /^[a-zA-Z]:/.test(normalized) ||  
  /[\x00-\x1f\x7f]/.test(normalized) ||
  parts.some(part => part === ".." || part === "." || part === "" || part.includes(":"))) 
  {
    throw new Error("Invalid file path.");
  }

  return parts.join("/");
}

app.get("/", (req, res) => {
  res.send("Welcome to SiteDrop API 🚀");
});


app.post("/upload", upload.array("websiteFiles", 50), async (req, res) => {
    try 
    {
      const files = req.files;

      if(!files || files.length === 0) 
      {
        return res.status(400).json({
          message: "Please select website files."
        });
      }


      let validatedFiles = files.map(file => {
        const relativePath = getSafeFilePath(file.originalname);
        const extension = path.posix.extname(relativePath).toLowerCase();
        const contentType = allowedTypes[extension];

        if (!contentType) {
          throw new Error(`Unsupported file: ${relativePath}`);
        }

        return { file, relativePath, contentType };
      });

      const firstFolders = validatedFiles.map(item =>
        item.relativePath.split('/')[0]
      );

      const allFilesHaveFolderPath = validatedFiles.every(item => 
        item.relativePath.includes('/')
      );

      const commonFolder = firstFolders.every(folder =>
        folder === firstFolders[0]
      );

      if(allFilesHaveFolderPath && commonFolder)
      {
        const folderName = firstFolders[0];

        validatedFiles = validatedFiles.map(item => ({
            ...item, 
            relativePath: item.relativePath.slice(folderName.length + 1)
        }));
      }

      const indexFile = validatedFiles.find(item => item.relativePath.toLowerCase() === "index.html");

      if (!indexFile) 
     {
        return res.status(400).json({
          message: "Please include index.html at the website root."
        });
      }

      const websiteId = randomUUID();


      for (const item of validatedFiles) {
        const key = `${websiteId}/${item.relativePath}`;

        const command = new PutObjectCommand({
          Bucket: process.env.S3_BUCKET_NAME,
          Key: key,
          Body: item.file.buffer,
          ContentType: item.contentType
        });

        await s3.send(command);
      }

      const cloudFrontDomain = process.env.CLOUDFRONT_DOMAIN.replace(/^https?:\/\//, "").replace(/\/$/, "");

      const websiteUrl = `https://${cloudFrontDomain}/${websiteId}/index.html`;

      return res.status(200).json({
        message: "Website uploaded successfully!",
        websiteId,
        websiteUrl
      });

    } 
    catch(error) 
    {
      console.error("Upload error:", error);
      return res.status(500).json({
        message: error.message || "Website upload failed."
      });
    }
  }
);

app.listen(PORT, () => {
  console.log(`SiteDrop running on port ${PORT}`);
});
