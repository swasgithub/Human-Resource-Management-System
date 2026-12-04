package com.EMS.ems_backend.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

 private final JwtAuthenticationFilter filter;
 private final RateLimitFilter rateLimitFilter;

 @Value("${app.frontend-url}")
 private String frontend;

 public SecurityConfig(JwtAuthenticationFilter filter, RateLimitFilter rateLimitFilter) {
  this.filter = filter;
  this.rateLimitFilter = rateLimitFilter;
 }

 @Bean
 PasswordEncoder passwordEncoder() {
  return new BCryptPasswordEncoder();
 }

 @Bean
 AuthenticationManager authenticationManager(
         AuthenticationConfiguration c) throws Exception {
  return c.getAuthenticationManager();
 }

 @Bean
 SecurityFilterChain chain(HttpSecurity h) throws Exception {
  return h
          .csrf(c -> c.disable())
          .cors(c -> c.configurationSource(cors()))
          .headers(headers -> headers
                  .frameOptions(frameOptions -> frameOptions.deny())
                  .contentTypeOptions(Customizer.withDefaults())
                  // Sent only on HTTPS requests by Spring Security's HSTS writer.
                  .httpStrictTransportSecurity(hsts -> hsts
                          .includeSubDomains(true)
                          .maxAgeInSeconds(31_536_000))
                  .contentSecurityPolicy(csp -> csp.policyDirectives(
                          "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'")))
          .sessionManagement(s ->
                  s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
          .formLogin(f -> f.disable())
          .httpBasic(b -> b.disable())
          .authorizeHttpRequests(a -> a
                  .requestMatchers(
                          HttpMethod.POST,
                          "/api/auth/login",
                          "/api/auth/activate",
                          "/api/auth/forgot-password",
                          "/api/auth/reset-password",
                          "/api/initial-admin-setup"
                  ).permitAll()
                  .requestMatchers("/api/employees/me").authenticated()
                  .requestMatchers(HttpMethod.GET, "/api/employees").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.GET, "/api/employees/direct-reports").hasRole("MANAGER")
                  // Employees can view their own project assignments.
                  .requestMatchers(HttpMethod.GET, "/api/employees/*/projects").authenticated()
                  .requestMatchers(HttpMethod.GET, "/api/employees/*").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.PUT, "/api/employees/*/manager").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.POST, "/api/employees").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.PUT, "/api/employees/*").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.DELETE, "/api/employees/*").hasAnyRole("HR", "ADMIN")
                  // Leave – apply and view own leaves
                  .requestMatchers(HttpMethod.POST, "/api/leaves").authenticated()
                  .requestMatchers(HttpMethod.PUT, "/api/leaves/*/cancel").authenticated()
                  .requestMatchers(HttpMethod.GET, "/api/employees/*/leaves").authenticated()
                  // Leave – reviewer queue: managers, HR, and admins
                  .requestMatchers(HttpMethod.GET, "/api/leaves/pending/my-queue")
                          .hasAnyRole("MANAGER", "HR", "ADMIN")
                  // Leave – approve/reject: managers, HR, and admins
                  .requestMatchers(HttpMethod.PUT, "/api/leaves/*/approve")
                          .hasAnyRole("MANAGER", "HR", "ADMIN")
                  .requestMatchers(HttpMethod.PUT, "/api/leaves/*/reject")
                          .hasAnyRole("MANAGER", "HR", "ADMIN")
                  // Leave – full list: admin only
                  .requestMatchers(HttpMethod.GET, "/api/leaves").hasRole("ADMIN")
                  // Meetings – create and invite: HR and MANAGER only
                  .requestMatchers(HttpMethod.POST, "/api/meetings").hasAnyRole("HR", "MANAGER")
                  .requestMatchers(HttpMethod.GET, "/api/meetings/invitable-employees").hasAnyRole("HR", "MANAGER")
                  // Meetings – participant status update (accept/decline): any authenticated employee
                  .requestMatchers(HttpMethod.PUT, "/api/meetings/*/participants/*/status").authenticated()
                  // Meetings – everything else: authenticated
                  .requestMatchers("/api/meetings/**").authenticated()
                  // Holidays – everyone can view the company calendar; HR and admins maintain it.
                  .requestMatchers(HttpMethod.GET, "/api/holidays/**").authenticated()
                  .requestMatchers(HttpMethod.POST, "/api/holidays/**").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.PUT, "/api/holidays/**").hasAnyRole("HR", "ADMIN")
                  .requestMatchers(HttpMethod.DELETE, "/api/holidays/**").hasAnyRole("HR", "ADMIN")
                  // Managers create projects and staff them with their direct reports.
                  .requestMatchers("/api/projects/**").hasAnyRole("MANAGER", "HR", "ADMIN")
                  .requestMatchers("/api/admin/**").hasRole("ADMIN")
                  .requestMatchers("/api/hr/**").hasRole("HR")
                  .anyRequest().authenticated()
          )
          .addFilterBefore(
                  rateLimitFilter,
                  UsernamePasswordAuthenticationFilter.class
          )
          .addFilterAfter(
                  filter,
                  RateLimitFilter.class
          )
          .build();
 }

 @Bean
 CorsConfigurationSource cors() {
  var c = new CorsConfiguration();

  c.setAllowedOriginPatterns(List.of(frontend, "http://localhost:3000"));
  c.setAllowedMethods(
          List.of("GET", "POST", "PUT", "DELETE", "OPTIONS")
  );
  c.setAllowedHeaders(
          List.of("Authorization", "Content-Type")
  );
  
  c.setAllowCredentials(true);

  var s = new UrlBasedCorsConfigurationSource();
  s.registerCorsConfiguration("/**", c);

  return s;
 }
}
