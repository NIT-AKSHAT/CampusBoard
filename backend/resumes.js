import express from "express";

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";

import {
  requireAuth,
  requireRole,
} from "./middleware/auth.js";

import Application from "./models/Application.js";

import Job from "./models/Job.js";

const router = express.Router();

let s3;

// Authentication and S3 initialization

router.use(requireAuth, (req, res, next) => {

  if (!process.env.S3_BUCKET || !process.env.AWS_REGION) {
    return res.status(503).json({
      message: "Resume storage is not configured",
    });
  }

  if (!s3) {
    s3 = new S3Client({
      region: process.env.AWS_REGION,
    });
  }

  next();
});

// Upload student resume

router.put(
  "/me",

  requireRole("student"),

  express.raw({
    type: "application/pdf",
    limit: "5mb",
  }),

  async (req, res) => {

    if (
      !Buffer.isBuffer(req.body) ||
      req.body.subarray(0, 5).toString() !== "%PDF-"
    ) {
      return res.status(415).json({
        message: "Please upload a valid PDF file",
      });
    }

    const studentId = req.user._id;

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,

      Key: `resumes/${studentId}.pdf`,

      Body: req.body,

      ContentType: "application/pdf",
    });

    await s3.send(command);

    res.status(200).json({
      message: "Resume uploaded successfully",
    });
  }
);

// Download student resume

router.get(
  "/applications/:id",

  requireRole("recruiter"),

  async (req, res) => {

    const applicationId = req.params.id;

    if (!/^[a-f0-9]{24}$/i.test(applicationId)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    const application =
      await Application.findById(applicationId);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    // Verify recruiter owns this job

    const job = await Job.findOne({
      _id: application.jobId,
      recruiterId: req.user._id,
    });

    if (!job) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET,

      Key: `resumes/${application.studentId}.pdf`,
    });

    try {

      const response = await s3.send(command);

      const fileBuffer = Buffer.from(
        await response.Body.transformToByteArray()
      );

      res.setHeader(
        "Content-Type",
        "application/pdf"
      );

      res.setHeader(
        "Content-Disposition",
        'attachment; filename="resume.pdf"'
      );

      res.setHeader(
        "Cache-Control",
        "private, no-store"
      );

      res.setHeader(
        "X-Content-Type-Options",
        "nosniff"
      );

      res.send(fileBuffer);

    } catch (error) {

      console.error("S3 download error:", error.name);

      if (
        error.name === "NoSuchKey" ||
        error.$metadata?.httpStatusCode === 403
      ) {
        return res.status(404).json({
          message: "Resume unavailable",
        });
      }

      throw error;
    }
  }
);

// Error handling

router.use((err, req, res, next) => {

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      message: "Resume must be smaller than 5 MB",
    });
  }

  console.error("Resume error:", err.name);

  res.status(500).json({
    message: "Resume operation failed",
  });
});

export default router;