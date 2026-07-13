package com.project.lostfound.service;

import org.springframework.web.multipart.MultipartFile;

public interface S3Service {

    /** Upload a file and return its S3 object key. */
    String uploadFile(MultipartFile file);

    /** Delete an object from S3 by its key. */
    void deleteFile(String objectKey);

    /** Generate a pre-signed GET URL valid for 1 hour. */
    String generatePresignedUrl(String objectKey);
}
