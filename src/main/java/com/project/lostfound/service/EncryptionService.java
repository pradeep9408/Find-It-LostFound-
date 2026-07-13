package com.project.lostfound.service;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Cipher;
import javax.crypto.spec.IvParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Base64;

/**
 * AES-256-CBC encryption / decryption for S3 object keys.
 * A random 16-byte IV is prepended to every ciphertext so each
 * encryption of the same plaintext produces a different result.
 * The AES key is read from application.properties / environment variable.
 */
@Service
public class EncryptionService {

    private static final String ALGORITHM = "AES/CBC/PKCS5Padding";

    @Value("${app.aes-secret-key}")
    private String rawKey;

    private SecretKeySpec secretKeySpec;

    @PostConstruct
    private void init() {
        // Pad or truncate to exactly 32 bytes (256 bits)
        byte[] keyBytes = Arrays.copyOf(
                rawKey.getBytes(StandardCharsets.UTF_8), 32
        );
        secretKeySpec = new SecretKeySpec(keyBytes, "AES");
    }

    /**
     * Encrypts a plain-text S3 object key.
     * Returns Base64( IV(16 bytes) + ciphertext ).
     */
    public String encrypt(String plainText) {
        try {
            byte[] iv = new byte[16];
            new SecureRandom().nextBytes(iv);
            IvParameterSpec ivSpec = new IvParameterSpec(iv);

            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.ENCRYPT_MODE, secretKeySpec, ivSpec);

            byte[] encrypted = cipher.doFinal(plainText.getBytes(StandardCharsets.UTF_8));

            // Prepend IV so we can recover it during decryption
            byte[] combined = new byte[iv.length + encrypted.length];
            System.arraycopy(iv,        0, combined, 0,          iv.length);
            System.arraycopy(encrypted, 0, combined, iv.length,  encrypted.length);

            return Base64.getEncoder().encodeToString(combined);
        } catch (Exception e) {
            throw new RuntimeException("Encryption failed", e);
        }
    }

    /**
     * Decrypts a value produced by {@link #encrypt(String)}.
     */
    public String decrypt(String encryptedBase64) {
        try {
            byte[] combined = Base64.getDecoder().decode(encryptedBase64);

            byte[] iv         = Arrays.copyOfRange(combined, 0,  16);
            byte[] cipherText = Arrays.copyOfRange(combined, 16, combined.length);

            IvParameterSpec ivSpec = new IvParameterSpec(iv);
            Cipher cipher = Cipher.getInstance(ALGORITHM);
            cipher.init(Cipher.DECRYPT_MODE, secretKeySpec, ivSpec);

            return new String(cipher.doFinal(cipherText), StandardCharsets.UTF_8);
        } catch (Exception e) {
            throw new RuntimeException("Decryption failed", e);
        }
    }
}
