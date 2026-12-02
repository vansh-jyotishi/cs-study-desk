package com.studentlearning.platform.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.studentlearning.platform.common.ApiException;

/**
 * Issues and checks signed login tokens of the form base64(userId:expiresAt).base64(HMAC-SHA256).
 * Tokens are stateless, so no sessions table is needed. Changing AUTH_SECRET logs everyone out.
 */
@Service
public class TokenService {

    private static final Logger log = LoggerFactory.getLogger(TokenService.class);
    private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64D = Base64.getUrlDecoder();

    private final byte[] secret;
    private final Duration lifetime;

    public TokenService(@Value("${app.auth.secret:}") String secret,
                        @Value("${app.auth.token-days:7}") long tokenDays) {
        if (secret == null || secret.isBlank()) {
            byte[] random = new byte[32];
            new SecureRandom().nextBytes(random);
            this.secret = random;
            log.warn("AUTH_SECRET is not set. Using a random secret, so users are logged out whenever the backend restarts.");
        } else {
            this.secret = secret.getBytes(StandardCharsets.UTF_8);
        }
        this.lifetime = Duration.ofDays(tokenDays);
    }

    public String issue(long userId) {
        long expiresAt = Instant.now().plus(lifetime).getEpochSecond();
        String payload = B64.encodeToString((userId + ":" + expiresAt).getBytes(StandardCharsets.UTF_8));
        return payload + "." + sign(payload);
    }

    /** Returns the user id inside a valid token, or throws 401. */
    public long verify(String token) {
        if (token == null) {
            throw ApiException.unauthorized("Please log in.");
        }
        int dot = token.indexOf('.');
        if (dot <= 0) {
            throw ApiException.unauthorized("Your login is invalid. Please log in again.");
        }
        String payload = token.substring(0, dot);
        String signature = token.substring(dot + 1);
        if (!MessageDigest.isEqual(sign(payload).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8))) {
            throw ApiException.unauthorized("Your login is invalid. Please log in again.");
        }
        try {
            String[] parts = new String(B64D.decode(payload), StandardCharsets.UTF_8).split(":");
            long userId = Long.parseLong(parts[0]);
            long expiresAt = Long.parseLong(parts[1]);
            if (Instant.now().getEpochSecond() > expiresAt) {
                throw ApiException.unauthorized("Your login has expired. Please log in again.");
            }
            return userId;
        } catch (IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
            throw ApiException.unauthorized("Your login is invalid. Please log in again.");
        }
    }

    private String sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return B64.encodeToString(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new IllegalStateException("Could not sign token", e);
        }
    }
}
