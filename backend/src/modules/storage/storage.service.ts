import { Injectable, BadRequestException } from '@nestjs/common';
import { Storage } from '@google-cloud/storage';
import * as AWS from 'aws-sdk';
import * as path from 'path';
import * as crypto from 'crypto';

export interface UploadResult {
  url: string;
  path: string;
  filename: string;
  size: number;
}

@Injectable()
export class StorageService {
  private readonly storageProvider: 'gcs' | 'aws' | 'local';
  private gcsStorage?: Storage;
  private s3?: AWS.S3;
  private readonly bucketName: string;

  constructor() {
    this.storageProvider = (process.env.STORAGE_PROVIDER as any) || 'gcs';
    this.bucketName = process.env.STORAGE_BUCKET || 'intellipatent-files';
    
    this.initializeStorage();
  }

  private initializeStorage() {
    switch (this.storageProvider) {
      case 'gcs':
        this.gcsStorage = new Storage({
          projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
          keyFilename: process.env.GOOGLE_CLOUD_KEY_FILE,
        });
        break;
        
      case 'aws':
        AWS.config.update({
          accessKeyId: process.env.AWS_ACCESS_KEY_ID,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
          region: process.env.AWS_REGION || 'us-east-1',
        });
        this.s3 = new AWS.S3();
        break;
        
      case 'local':
        // For local development
        break;
        
      default:
        throw new Error(`Unsupported storage provider: ${this.storageProvider}`);
    }
  }

  async uploadPatentFile(
    file: Express.Multer.File,
    userId: string,
  ): Promise<UploadResult> {
    try {
      // Generate unique filename
      const fileExtension = path.extname(file.originalname);
      const timestamp = new Date().getTime();
      const randomId = crypto.randomBytes(8).toString('hex');
      const filename = `patents/${userId}/${timestamp}-${randomId}${fileExtension}`;
      
      switch (this.storageProvider) {
        case 'gcs':
          return await this.uploadToGCS(file, filename);
          
        case 'aws':
          return await this.uploadToS3(file, filename);
          
        case 'local':
          return await this.uploadToLocal(file, filename);
          
        default:
          throw new Error(`Upload not implemented for ${this.storageProvider}`);
      }
    } catch (error) {
      throw new BadRequestException(`File upload failed: ${error.message}`);
    }
  }

  private async uploadToGCS(
    file: Express.Multer.File,
    filename: string,
  ): Promise<UploadResult> {
    const bucket = this.gcsStorage.bucket(this.bucketName);
    const blob = bucket.file(filename);

    const stream = blob.createWriteStream({
      metadata: {
        contentType: file.mimetype,
      },
    });

    return new Promise((resolve, reject) => {
      stream.on('error', reject);
      
      stream.on('finish', async () => {
        try {
          // Make the file public or generate signed URL
          if (process.env.STORAGE_PUBLIC === 'true') {
            await blob.makePublic();
            const url = `https://storage.googleapis.com/${this.bucketName}/${filename}`;
            resolve({
              url,
              path: filename,
              filename: path.basename(filename),
              size: file.size,
            });
          } else {
            // Generate signed URL for private access
            const [signedUrl] = await blob.getSignedUrl({
              action: 'read',
              expires: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
            });
            resolve({
              url: signedUrl,
              path: filename,
              filename: path.basename(filename),
              size: file.size,
            });
          }
        } catch (error) {
          reject(error);
        }
      });

      stream.end(file.buffer);
    });
  }

  private async uploadToS3(
    file: Express.Multer.File,
    filename: string,
  ): Promise<UploadResult> {
    const params = {
      Bucket: this.bucketName,
      Key: filename,
      Body: file.buffer,
      ContentType: file.mimetype,
      ACL: process.env.STORAGE_PUBLIC === 'true' ? 'public-read' : 'private',
    };

    const result = await this.s3.upload(params).promise();

    return {
      url: result.Location,
      path: filename,
      filename: path.basename(filename),
      size: file.size,
    };
  }

  private async uploadToLocal(
    file: Express.Multer.File,
    filename: string,
  ): Promise<UploadResult> {
    const fs = require('fs').promises;
    const uploadDir = process.env.LOCAL_UPLOAD_DIR || './uploads';
    const fullPath = path.join(uploadDir, filename);
    
    // Ensure directory exists
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    
    // Write file
    await fs.writeFile(fullPath, file.buffer);
    
    const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
    
    return {
      url: `${baseUrl}/files/${filename}`,
      path: fullPath,
      filename: path.basename(filename),
      size: file.size,
    };
  }

  async getFileSignedUrl(
    filePath: string,
    expiresInMinutes: number = 60,
  ): Promise<string> {
    try {
      switch (this.storageProvider) {
        case 'gcs':
          const gcsFile = this.gcsStorage.bucket(this.bucketName).file(filePath);
          const [signedUrl] = await gcsFile.getSignedUrl({
            action: 'read',
            expires: Date.now() + expiresInMinutes * 60 * 1000,
          });
          return signedUrl;
          
        case 'aws':
          const params = {
            Bucket: this.bucketName,
            Key: filePath,
            Expires: expiresInMinutes * 60,
          };
          return this.s3.getSignedUrl('getObject', params);
          
        case 'local':
          const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
          return `${baseUrl}/files/${filePath}`;
          
        default:
          throw new Error(`Signed URL not implemented for ${this.storageProvider}`);
      }
    } catch (error) {
      throw new BadRequestException(`Failed to generate signed URL: ${error.message}`);
    }
  }

  async deleteOldFiles(
    olderThanDays: number = 30,
    directory?: string,
  ): Promise<{ deletedCount: number; errors: string[] }> {
    const errors: string[] = [];
    let deletedCount = 0;
    
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);
      
      switch (this.storageProvider) {
        case 'gcs':
          const bucket = this.gcsStorage.bucket(this.bucketName);
          const [files] = await bucket.getFiles({
            prefix: directory || 'patents/',
          });
          
          for (const file of files) {
            const [metadata] = await file.getMetadata();
            const createdDate = new Date(metadata.timeCreated);
            
            if (createdDate < cutoffDate) {
              try {
                await file.delete();
                deletedCount++;
              } catch (error) {
                errors.push(`Failed to delete ${file.name}: ${error.message}`);
              }
            }
          }
          break;
          
        case 'aws':
          const listParams = {
            Bucket: this.bucketName,
            Prefix: directory || 'patents/',
          };
          
          const objects = await this.s3.listObjectsV2(listParams).promise();
          
          for (const obj of objects.Contents || []) {
            if (obj.LastModified && obj.LastModified < cutoffDate) {
              try {
                await this.s3.deleteObject({
                  Bucket: this.bucketName,
                  Key: obj.Key,
                }).promise();
                deletedCount++;
              } catch (error) {
                errors.push(`Failed to delete ${obj.Key}: ${error.message}`);
              }
            }
          }
          break;
          
        case 'local':
          const fs = require('fs').promises;
          const uploadDir = process.env.LOCAL_UPLOAD_DIR || './uploads';
          const targetDir = path.join(uploadDir, directory || 'patents');
          
          try {
            const files = await fs.readdir(targetDir, { recursive: true });
            
            for (const file of files) {
              const filePath = path.join(targetDir, file);
              const stats = await fs.stat(filePath);
              
              if (stats.isFile() && stats.mtime < cutoffDate) {
                try {
                  await fs.unlink(filePath);
                  deletedCount++;
                } catch (error) {
                  errors.push(`Failed to delete ${filePath}: ${error.message}`);
                }
              }
            }
          } catch (error) {
            errors.push(`Failed to read directory ${targetDir}: ${error.message}`);
          }
          break;
          
        default:
          throw new Error(`File deletion not implemented for ${this.storageProvider}`);
      }
      
      return { deletedCount, errors };
    } catch (error) {
      throw new BadRequestException(`Failed to delete old files: ${error.message}`);
    }
  }

  async fileExists(filePath: string): Promise<boolean> {
    try {
      switch (this.storageProvider) {
        case 'gcs':
          const [exists] = await this.gcsStorage
            .bucket(this.bucketName)
            .file(filePath)
            .exists();
          return exists;
          
        case 'aws':
          try {
            await this.s3.headObject({
              Bucket: this.bucketName,
              Key: filePath,
            }).promise();
            return true;
          } catch (error) {
            if (error.code === 'NotFound') {
              return false;
            }
            throw error;
          }
          
        case 'local':
          const fs = require('fs').promises;
          try {
            await fs.access(filePath);
            return true;
          } catch {
            return false;
          }
          
        default:
          return false;
      }
    } catch (error) {
      console.error(`Error checking file existence: ${error.message}`);
      return false;
    }
  }

  async getFileMetadata(filePath: string): Promise<any> {
    try {
      switch (this.storageProvider) {
        case 'gcs':
          const [metadata] = await this.gcsStorage
            .bucket(this.bucketName)
            .file(filePath)
            .getMetadata();
          return metadata;
          
        case 'aws':
          const result = await this.s3.headObject({
            Bucket: this.bucketName,
            Key: filePath,
          }).promise();
          return result;
          
        case 'local':
          const fs = require('fs').promises;
          const stats = await fs.stat(filePath);
          return stats;
          
        default:
          return null;
      }
    } catch (error) {
      console.error(`Error getting file metadata: ${error.message}`);
      return null;
    }
  }
}