package com.velaro.velaro_backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
public class BrevoRestClientConfig {

    @Bean(name = "brevoRestClient")
    public RestClient brevoRestClient(
            @Value("${brevo.base-url:https://api.brevo.com/v3}") String baseUrl,
            @Value("${brevo.connect-timeout-ms:5000}") int connectTimeoutMs,
            @Value("${brevo.read-timeout-ms:10000}") int readTimeoutMs) {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(connectTimeoutMs);
        requestFactory.setReadTimeout(readTimeoutMs);

        return RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .build();
    }
}
