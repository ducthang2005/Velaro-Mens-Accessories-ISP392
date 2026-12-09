package com.velaro.velaro_backend.notification.realtime;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.velaro.velaro_backend.notification.dto.RealtimeEventPayload;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.redis.enabled", havingValue = "true")
public class RedisRealtimeEventPublisher implements RealtimeEventPublisher {

    public static final String CHANNEL = "velaro:realtime:events";

    private final StringRedisTemplate stringRedisTemplate;
    private final ObjectMapper objectMapper;
    private final SseEmitterRegistry sseEmitterRegistry;

    @Override
    public void publish(RealtimeEventPayload payload) {
        try {
            String json = objectMapper.writeValueAsString(payload);
            stringRedisTemplate.convertAndSend(CHANNEL, json);
        } catch (Exception e) {
            log.warn("Redis Pub/Sub publish failed, falling back to local SSE dispatch: {}", e.getMessage());
            LocalRealtimeEventPublisher.dispatchLocally(sseEmitterRegistry, payload);
        }
    }

    @Configuration
    @ConditionalOnProperty(name = "app.redis.enabled", havingValue = "true")
    static class RedisRealtimeSubscriberConfig {

        @Bean
        public RedisMessageListenerContainer realtimeRedisListenerContainer(
                RedisConnectionFactory connectionFactory,
                SseEmitterRegistry sseEmitterRegistry,
                ObjectMapper objectMapper) {
            RedisMessageListenerContainer container = new RedisMessageListenerContainer();
            container.setConnectionFactory(connectionFactory);
            MessageListener listener = (Message message, byte[] pattern) -> {
                try {
                    String json = new String(message.getBody(), StandardCharsets.UTF_8);
                    RealtimeEventPayload payload = objectMapper.readValue(json, RealtimeEventPayload.class);
                    LocalRealtimeEventPublisher.dispatchLocally(sseEmitterRegistry, payload);
                } catch (Exception e) {
                    log.warn("Failed to process Redis realtime message: {}", e.getMessage());
                }
            };
            container.addMessageListener(listener, new ChannelTopic(CHANNEL));
            return container;
        }
    }
}
