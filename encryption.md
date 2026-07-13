# Image Encryption — How It Works Internally

## Overview

When a user uploads an image to the Campus Lost & Found platform, the image file
itself is stored in Amazon S3. However, the **S3 object key** (the file path inside
the bucket) is **never stored in plain text** in the database. It is encrypted using
**AES-256-CBC** before being saved to PostgreSQL.

This document explains every internal step — what happens, why it happens, and
which line of code is responsible.

---

## What Is Being Encrypted

When an image is uploaded to S3, Amazon assigns it a unique path called the
**object key**. For example:

```
items/images/550e8400-e29b-41d4-a716-446655440000-wallet.jpg
```

This object key is what you need to:
- Retrieve the image from S3
- Delete the image from S3
- Generate a pre-signed URL to display the image

If this key were stored in plain text in the database, anyone with database access
could reconstruct the S3 path and potentially access or manipulate the images.

**The solution: encrypt the object key with AES before storing it in the database.**

---

## The AES Secret Key

The encryption key is a 32-character string configured in `application.properties`:

```properties
app.aes-secret-key=LostFoundSecureKey2024!AES256Bit
```

This is loaded by `EncryptionService.java` at application startup via
`@Value("${app.aes-secret-key}")`.

### Key Preparation (`@PostConstruct` in `EncryptionService.java`)

```java
@PostConstruct
private void init() {
    byte[] keyBytes = Arrays.copyOf(
            rawKey.getBytes(StandardCharsets.UTF_8), 32
    );
    secretKeySpec = new SecretKeySpec(keyBytes, "AES");
}
```

**What happens here:**
1. The raw string from `application.properties` is read
2. It is converted to a byte array using UTF-8 encoding
3. `Arrays.copyOf(..., 32)` pads or truncates it to exactly 32 bytes
   - 32 bytes = 256 bits → this is why it is called **AES-256**
4. A `SecretKeySpec` object is created — this is the Java cryptographic key object
   that the `Cipher` class needs to perform encryption and decryption

This runs once when Spring Boot starts, before any request is processed.

---

## Encryption Algorithm: AES-256-CBC with PKCS5Padding

```java
private static final String ALGORITHM = "AES/CBC/PKCS5Padding";
```

This string tells Java exactly which cipher configuration to use:

| Part | Meaning |
|---|---|
| `AES` | Advanced Encryption Standard — the encryption algorithm |
| `CBC` | Cipher Block Chaining — the mode of operation |
| `PKCS5Padding` | How the input is padded to fill the last block |

### Why CBC Mode?

AES works on fixed-size **blocks** of 16 bytes at a time. If the input text is
longer than 16 bytes, it is split into multiple blocks.

In **ECB (Electronic Codebook)** mode — the simplest mode — each block is encrypted
independently with the same key. This means identical input blocks produce identical
output blocks, which leaks patterns.

In **CBC (Cipher Block Chaining)** mode, each block is **XORed with the previous
encrypted block** before being encrypted. This means:
- Identical inputs produce different outputs
- Each block depends on all blocks before it
- The very first block is XORed with a random **Initialization Vector (IV)**

### Why PKCS5Padding?

AES requires each block to be exactly 16 bytes. If the last block of the input is
shorter than 16 bytes, PKCS5Padding fills the remaining bytes with a value equal to
the number of missing bytes.

For example, if 3 bytes are missing, 3 bytes of value `0x03` are appended.
This padding is automatically removed during decryption.

---

## The Initialization Vector (IV)

```java
byte[] iv = new byte[16];
new SecureRandom().nextBytes(iv);
IvParameterSpec ivSpec = new IvParameterSpec(iv);
```

**What is the IV?**

The IV is a random 16-byte value generated fresh for **every single encryption call**.
It is used as the starting point for CBC chaining — it is XORed with the first block
of plaintext before encryption.

**Why is it random every time?**

Without a random IV, encrypting the same S3 object key twice would always produce the
same encrypted output. An attacker who saw two identical encrypted values in the
database would know the underlying plaintext was the same.

With a random IV, encrypting `"items/images/uuid-wallet.jpg"` twice produces two
completely different encrypted strings, even though the input and AES key are identical.

**How is the IV recovered during decryption?**

The IV is prepended to the ciphertext before Base64 encoding:

```java
byte[] combined = new byte[iv.length + encrypted.length];
System.arraycopy(iv,        0, combined, 0,         iv.length);
System.arraycopy(encrypted, 0, combined, iv.length, encrypted.length);
```

This creates a combined byte array:
```
[ IV (16 bytes) | Ciphertext (N bytes) ]
```

During decryption, the first 16 bytes are extracted as the IV and the rest is the
ciphertext. The AES key is not stored here — only the IV is.

---

## Step-by-Step Encryption (`encrypt()` method)

**Input:** `"items/images/550e8400-wallet.jpg"` (plain S3 object key)

### Step 1: Generate a random IV

```java
byte[] iv = new byte[16];
new SecureRandom().nextBytes(iv);
```

A cryptographically secure random number generator fills 16 bytes.

Example IV (in hex): `3A F2 9C 1B 7E 44 02 D8 5C 11 E0 93 6F A2 BB 40`

### Step 2: Initialize the Cipher in ENCRYPT mode

```java
Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
cipher.init(Cipher.ENCRYPT_MODE, secretKeySpec, ivSpec);
```

This configures the `Cipher` object with:
- The AES-256 key (from `SecretKeySpec`)
- The random IV (from `IvParameterSpec`)
- Mode: ENCRYPT

### Step 3: Encrypt the plaintext

```java
byte[] encrypted = cipher.doFinal(
    plainText.getBytes(StandardCharsets.UTF_8)
);
```

The plain S3 key string is converted to UTF-8 bytes, then AES-CBC encrypts them.
The output is raw binary bytes — not human readable, not storable as a text column
in PostgreSQL.

Example ciphertext bytes (hex): `7C 3A E1 09 F4 BB 22 ... (variable length)`

### Step 4: Combine IV + Ciphertext

```java
byte[] combined = new byte[iv.length + encrypted.length];
System.arraycopy(iv,        0, combined, 0,         iv.length);
System.arraycopy(encrypted, 0, combined, iv.length, encrypted.length);
```

The IV (16 bytes) is placed at the front, followed by the ciphertext.

```
combined = [3A F2 9C 1B 7E 44 02 D8 5C 11 E0 93 6F A2 BB 40 | 7C 3A E1 09 F4 BB 22 ...]
            ←────────── IV (16 bytes) ──────────→             ←──── Ciphertext ────→
```

### Step 5: Base64 encode

```java
return Base64.getEncoder().encodeToString(combined);
```

The combined binary array is encoded to a Base64 string so it can be stored in a
`VARCHAR` column in PostgreSQL.

**Output:** `"Ov KcG+RE...base64string..."` — this is what goes into `encrypted_object_key`

---

## Step-by-Step Decryption (`decrypt()` method)

**Input:** `"Ov KcG+RE...base64string..."` (from `encrypted_object_key` column in DB)

### Step 1: Base64 decode

```java
byte[] combined = Base64.getDecoder().decode(encryptedBase64);
```

Converts the stored string back to the original binary byte array:
```
[IV (16 bytes) | Ciphertext (N bytes)]
```

### Step 2: Split IV and Ciphertext

```java
byte[] iv         = Arrays.copyOfRange(combined, 0,  16);
byte[] cipherText = Arrays.copyOfRange(combined, 16, combined.length);
```

- First 16 bytes → IV (the same random IV that was used during encryption)
- Remaining bytes → Ciphertext

### Step 3: Initialize the Cipher in DECRYPT mode

```java
IvParameterSpec ivSpec = new IvParameterSpec(iv);
Cipher cipher = Cipher.getInstance("AES/CBC/PKCS5Padding");
cipher.init(Cipher.DECRYPT_MODE, secretKeySpec, ivSpec);
```

The same AES key (`secretKeySpec`) and the recovered IV are used.
Mode is now DECRYPT.

### Step 4: Decrypt

```java
return new String(cipher.doFinal(cipherText), StandardCharsets.UTF_8);
```

AES-CBC decryption reverses the encryption, PKCS5 padding is automatically stripped,
and the result is converted back to a UTF-8 string.

**Output:** `"items/images/550e8400-wallet.jpg"` — the original plain S3 object key

---

## Where Encryption and Decryption Are Called

### Encryption — called during image upload

**File:** `ImageServiceImpl.java`

```java
// Step 1: upload file to S3, get plain object key
String objectKey = s3Service.uploadFile(file);

// Step 2: encrypt the object key immediately
String encryptedKey = encryptionService.encrypt(objectKey);

// Step 3: save ONLY the encrypted key to PostgreSQL
ItemImage image = ItemImage.builder()
        .encryptedObjectKey(encryptedKey)   // ← encrypted, never plain
        .originalFileName(file.getOriginalFilename())
        .contentType(file.getContentType())
        .fileSize(file.getSize())
        .lostItem(item)
        .build();
imageRepository.save(image);
```

The plain `objectKey` only exists in memory for a fraction of a second.
It is never written to the database.

### Decryption — called in 3 places

**1. When displaying images (generating pre-signed URL):**

```java
private ImageResponse toResponseDecrypted(ItemImage image) {
    String objectKey = encryptionService.decrypt(image.getEncryptedObjectKey());
    String presignedUrl = s3Service.generatePresignedUrl(objectKey);
    return toResponse(image, objectKey);
}
```

**2. When deleting a single image:**

```java
String objectKey = encryptionService.decrypt(image.getEncryptedObjectKey());
s3Service.deleteFile(objectKey);
imageRepository.delete(image);
```

**3. When deleting all images for an item:**

```java
for (ItemImage image : images) {
    String objectKey = encryptionService.decrypt(image.getEncryptedObjectKey());
    s3Service.deleteFile(objectKey);
}
imageRepository.deleteAll(images);
```

---

## Complete End-to-End Workflow

### Upload Flow

```
User selects image in browser
        │
        ▼
[Frontend] ImageUploader.tsx
  • Validates file type (JPG/PNG/WEBP only)
  • Validates file size (max 5 MB)
  • Validates image count (max 3 total)
  • Shows local preview using URL.createObjectURL()
        │
        ▼
[Frontend] POST /api/lost-items/{id}/images
  • Sends multipart/form-data with file bytes
  • JWT token in Authorization header
        │
        ▼
[Backend] ImageController.java
  • Receives MultipartFile list
  • Passes to ImageServiceImpl
        │
        ▼
[Backend] ImageServiceImpl.uploadImagesForLostItem()
  • Fetches LostItem from DB
  • Verifies caller is owner or ADMIN
  • Counts existing images (must be < 3)
  • Calls ImageValidator.validate() (server-side check)
        │
        ▼ for each file:
        │
        ├──▶ S3ServiceImpl.uploadFile(file)
        │      • Generates unique object key:
        │        "items/images/{UUID}-{filename}"
        │      • Sends PutObjectRequest to AWS S3
        │      • Image file stored in S3 bucket (private)
        │      • Returns plain object key string
        │
        ├──▶ EncryptionService.encrypt(objectKey)
        │      • Generates random 16-byte IV (SecureRandom)
        │      • AES-256-CBC encrypts the object key
        │      • Prepends IV to ciphertext: [IV | Ciphertext]
        │      • Base64 encodes the combined bytes
        │      • Returns encrypted Base64 string
        │
        ├──▶ imageRepository.save(ItemImage)
        │      • Stores in PostgreSQL:
        │        encrypted_object_key = "a3Vm5TyX9..."  ← AES+Base64
        │        original_file_name   = "wallet.jpg"
        │        content_type         = "image/jpeg"
        │        file_size            = 204800
        │        lost_item_id         = 5
        │
        └──▶ S3ServiceImpl.generatePresignedUrl(objectKey)
               • Uses plain objectKey (still in memory)
               • Creates signed URL valid for 1 hour
               • Returns URL to frontend as ImageResponse
        │
        ▼
[Frontend] Receives ImageResponse
  • { id, imageUrl, originalFileName, fileSize, uploadedAt }
  • imageUrl is the pre-signed URL → image renders in browser
```

### Retrieval Flow

```
User opens Lost Item detail page
        │
        ▼
[Frontend] GET /api/lost-items/{id}
        │
        ▼
[Backend] LostItemServiceImpl.getLostItemById()
  • Fetches LostItem from DB
  • Calls imageService.getImagesForLostItem(id)
        │
        ▼
[Backend] ImageServiceImpl.getImagesForLostItem()
  • Fetches all ItemImage records for this lostItemId
  • For each image calls toResponseDecrypted()
        │
        ▼ for each image:
        │
        ├──▶ EncryptionService.decrypt(encryptedObjectKey)
        │      • Base64 decodes the stored string → binary bytes
        │      • Splits first 16 bytes as IV, rest as ciphertext
        │      • AES-256-CBC decrypts using secretKeySpec + IV
        │      • PKCS5 padding stripped automatically
        │      • Returns plain S3 object key string
        │
        └──▶ S3ServiceImpl.generatePresignedUrl(objectKey)
               • Creates a fresh signed URL valid for 1 hour
               • Returns URL string
        │
        ▼
[Backend] Returns LostItemResponse
  • Includes List<ImageResponse> with pre-signed URLs
        │
        ▼
[Frontend] ImageGallery.tsx
  • Renders <img src={imageUrl}> for each image
  • Image loads directly from S3 via signed URL
  • No backend proxy — browser fetches image directly from S3
```

### Deletion Flow

```
User clicks delete on an image
        │
        ▼
[Frontend] DELETE /api/images/{imageId}
        │
        ▼
[Backend] ImageController → ImageServiceImpl.deleteImage()
  • Fetches ItemImage from DB
  • Verifies caller is owner or ADMIN
  • Calls EncryptionService.decrypt(encryptedObjectKey)
        → gets back plain S3 object key
  • Calls S3ServiceImpl.deleteFile(objectKey)
        → sends DeleteObjectRequest to AWS S3
        → image file permanently removed from S3
  • Calls imageRepository.delete(image)
        → ItemImage record permanently removed from PostgreSQL
```

---

## What Is Stored Where — Summary Table

| Data | Location | Format |
|---|---|---|
| Image file (binary) | Amazon S3 | Raw JPG/PNG/WEBP (private, no public access) |
| S3 object key | PostgreSQL `encrypted_object_key` | AES-256-CBC encrypted, Base64 encoded |
| Original file name | PostgreSQL `original_file_name` | Plain text |
| Content type | PostgreSQL `content_type` | Plain text (e.g. `image/jpeg`) |
| File size | PostgreSQL `file_size` | Integer (bytes) |
| Image URL | Nowhere (not stored) | Generated fresh on every request, expires in 1 hour |
| AES secret key | `application.properties` / env var | Plain text (must be kept secret) |
| IV (initialization vector) | Embedded in `encrypted_object_key` | First 16 bytes of the Base64-decoded value |

---

## Why This Design Is Secure

### Threat: Attacker gets database access
- They see `encrypted_object_key` values like `"a3Vm5TyX9mN2Kp8..."`
- Without the AES key from `application.properties`, this is meaningless
- They cannot reconstruct the S3 path
- They cannot access any image

### Threat: Attacker gets S3 bucket access
- They see files like `items/images/uuid-wallet.jpg`
- The bucket is private — no public URLs work
- Without a valid pre-signed URL (generated by the backend), S3 returns `403 Forbidden`
- They cannot link any file to a specific user or item (no metadata in S3)

### Threat: Attacker intercepts a pre-signed URL
- The URL expires in 1 hour — useless after that
- The URL only gives GET access to that one specific file
- Cannot be used to list other files or modify anything

### Threat: Attacker gets both DB + S3 access (no AES key)
- They can see files in S3 but cannot match them to DB records
- The encrypted keys in DB don't reveal which S3 file they refer to
- Still cannot access images through the application

### Full compromise requires ALL THREE:
```
PostgreSQL DB  (encrypted_object_key)
      +
application.properties  (AES secret key)
      +
AWS credentials  (to call S3)
```

Only the running Spring Boot application holds all three simultaneously.

---

## Key Classes Reference

| Class | Package | Responsibility |
|---|---|---|
| `EncryptionService` | `service` | AES-256-CBC encrypt/decrypt of S3 object keys |
| `S3ServiceImpl` | `service.impl` | Upload, delete, generate pre-signed URLs in S3 |
| `ImageServiceImpl` | `service.impl` | Orchestrates upload/read/delete, calls encrypt/decrypt |
| `ImageController` | `controller` | REST endpoints for image upload and deletion |
| `ItemImage` | `entity` | JPA entity — stores encrypted key + metadata in PostgreSQL |
| `ImageValidator` | `util` | Validates file type, size, count before upload |
| `S3Config` | `config` | Creates `S3Client` and `S3Presigner` Spring beans |
