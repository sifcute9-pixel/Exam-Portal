
package com.project.examportalbackend.configurations;

import com.project.examportalbackend.services.implementation.UserDetailsServiceImpl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.method.configuration.EnableGlobalMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
public class SecurityConfig extends WebSecurityConfigurerAdapter {

    @Autowired
    private UserDetailsServiceImpl userDetailsServiceImpl;

    @Autowired
    private JwtRequestFilter jwtRequestFilter;

    @Bean
    @Override
    public AuthenticationManager authenticationManagerBean() throws Exception {
        return super.authenticationManagerBean();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // CẤU HÌNH CORS CHO FRONTEND
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(Arrays.asList(
                "http://localhost:3000",
                "http://127.0.0.1:3000"
        ));

        configuration.setAllowedMethods(Arrays.asList(
                "GET", "POST", "PUT", "DELETE", "OPTIONS"
        ));

        configuration.setAllowedHeaders(Arrays.asList("*"));

        configuration.setExposedHeaders(Arrays.asList(
                "Authorization"
        ));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Override
    protected void configure(HttpSecurity http) throws Exception {

        http.cors();

        http.csrf().disable()
                .authorizeRequests()

                // CHO PHÉP PREFLIGHT REQUEST
                .antMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // AUTHENTICATION
                .antMatchers("/api/register").permitAll()
                .antMatchers("/api/login").permitAll()

                // ADMIN USER MANAGEMENT
                .antMatchers("/api/admin/users/**")
                .hasAuthority("ADMIN")

                // USER PROFILE
                .antMatchers(HttpMethod.GET, "/api/user/profile")
                .hasAnyAuthority("USER", "ADMIN", "TEACHER")

                .antMatchers(HttpMethod.PUT, "/api/user/profile")
                .hasAnyAuthority("USER", "ADMIN", "TEACHER")

                // CATEGORY
                .antMatchers(HttpMethod.POST, "/api/category/**")
                .hasAuthority("ADMIN")

                .antMatchers(HttpMethod.GET, "/api/category/**")
                .hasAnyAuthority("USER", "ADMIN")

                .antMatchers(HttpMethod.PUT, "/api/category/**")
                .hasAuthority("ADMIN")

                .antMatchers(HttpMethod.DELETE, "/api/category/**")
                .hasAuthority("ADMIN")

                // CLASSROOM

                // STUDENT THAM GIA LỚP
                .antMatchers(HttpMethod.POST, "/api/classroom/join")
                .hasAuthority("USER")

                // ADMIN, TEACHER TẠO LỚP
                .antMatchers(HttpMethod.POST, "/api/classroom/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                // STUDENT XEM LỚP ĐÃ THAM GIA
                .antMatchers(HttpMethod.GET, "/api/classroom/my")
                .hasAuthority("USER")

                // ADMIN, TEACHER, STUDENT LẤY CHI TIẾT LỚP
                .antMatchers(HttpMethod.GET, "/api/classroom/*")
                .hasAnyAuthority("USER", "ADMIN", "TEACHER")

                // ADMIN, TEACHER XEM DANH SÁCH VÀ TÌM KIẾM LỚP
                .antMatchers(HttpMethod.GET, "/api/classroom/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                // STUDENT RỜI LỚP
                .antMatchers(HttpMethod.DELETE, "/api/classroom/*/leave")
                .hasAuthority("USER")

                // ADMIN, TEACHER XÓA LỚP
                .antMatchers(HttpMethod.DELETE, "/api/classroom/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                // ADMIN, TEACHER CẬP NHẬT LỚP
                .antMatchers(HttpMethod.PUT, "/api/classroom/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                // QUIZ
                .antMatchers(HttpMethod.POST, "/api/quiz/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                .antMatchers(HttpMethod.GET, "/api/quiz/**")
                .hasAnyAuthority("USER", "ADMIN", "TEACHER")

                .antMatchers(HttpMethod.PUT, "/api/quiz/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                .antMatchers(HttpMethod.DELETE, "/api/quiz/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                // QUESTION
                .antMatchers(HttpMethod.POST, "/api/question/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                .antMatchers(HttpMethod.GET, "/api/question/**")
                .hasAnyAuthority("USER", "ADMIN", "TEACHER")

                .antMatchers(HttpMethod.PUT, "/api/question/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                .antMatchers(HttpMethod.DELETE, "/api/question/**")
                .hasAnyAuthority("ADMIN", "TEACHER")

                // QUIZ RESULT
                .antMatchers(HttpMethod.POST, "/api/quizResult/submit")
                .hasAuthority("USER")

                .antMatchers(HttpMethod.GET, "/api/quizResult/all")
                .hasAuthority("ADMIN")

                .antMatchers(HttpMethod.GET, "/api/quizResult/**")
                .hasAnyAuthority("USER", "ADMIN")

                .antMatchers(HttpMethod.DELETE, "/api/quizResult/**")
                .hasAuthority("ADMIN")

                // AI ASSISTANT - yêu cầu đăng nhập và đúng vai trò hệ thống
                .antMatchers("/api/ai-assistant/**")
                .hasAnyAuthority("USER")

                // DEFAULT
                .anyRequest().denyAll()

                .and()
                .sessionManagement()
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS);

        http.addFilterBefore(
                jwtRequestFilter,
                UsernamePasswordAuthenticationFilter.class
        );
    }

    @Override
    public void configure(
            AuthenticationManagerBuilder authenticationManagerBuilder
    ) throws Exception {

        authenticationManagerBuilder
                .userDetailsService(userDetailsServiceImpl)
                .passwordEncoder(passwordEncoder());
    }
}
