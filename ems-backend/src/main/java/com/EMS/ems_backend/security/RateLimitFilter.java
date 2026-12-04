package com.EMS.ems_backend.security;

import io.github.bucket4j.Bandwidth;
import io.github.bucket4j.Bucket;
import io.github.bucket4j.ConsumptionProbe;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int    MAX_REQUESTS  = 10;
   
    private static final Duration WINDOW      = Duration.ofMinutes(1);

   
    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest  request,
                                    HttpServletResponse response,
                                    FilterChain         chain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Only rate-limit the sensitive auth endpoints
        if (!isRateLimited(request.getMethod(), path)) {
            chain.doFilter(request, response);
            return;
        }

        String clientIp = resolveClientIp(request);
        Bucket bucket   = buckets.computeIfAbsent(clientIp, ip -> newBucket());

        ConsumptionProbe probe = bucket.tryConsumeAndReturnRemaining(1);
        if (probe.isConsumed()) {
            // Token consumed — allow the request through
            chain.doFilter(request, response);
        } else {
            // Bucket empty — return 429 with Retry-After
            long waitSeconds = Math.max(1,
                    (long) Math.ceil(probe.getNanosToWaitForRefill() / 1_000_000_000.0));

            response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setHeader("Retry-After", String.valueOf(waitSeconds));
            response.getWriter().write(
                    "{\"error\":\"Too many requests. Please wait before trying again.\","
                  + "\"retryAfterSeconds\":" + waitSeconds + "}"
            );
        }
    }

   

    private static boolean isRateLimited(String method, String path) {
        if (!"POST".equalsIgnoreCase(method)) return false;
        return path.equals("/api/auth/login");
    }

    
    private static String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            // first entry is the client
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }


    private static Bucket newBucket() {
        Bandwidth limit = Bandwidth.builder()
                .capacity(MAX_REQUESTS)
                .refillGreedy(MAX_REQUESTS, WINDOW)
                .build();
        return Bucket.builder().addLimit(limit).build();
    }
}
