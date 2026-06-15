package com.supplychain.enrichment;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {
        "spring.kafka.bootstrap-servers=localhost:9092",
        "spring.kafka.properties.security.protocol=PLAINTEXT",
        "spring.kafka.properties.sasl.mechanism=PLAIN",
        "spring.kafka.properties.sasl.jaas.config=",
        "anthropic.api.key=test-key",
        "CONFLUENT_API_KEY=test",
        "CONFLUENT_API_SECRET=test",
        "CONFLUENT_BOOTSTRAP_SERVERS=localhost:9092"
})
class EnrichmentServiceApplicationTests {

    @Test
    void contextLoads() {
    }
}
