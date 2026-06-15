package com.supplychain.alertpipeline;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.TestPropertySource;

@SpringBootTest
@TestPropertySource(properties = {
    "CONFLUENT_BOOTSTRAP_SERVERS=localhost:9092",
    "CONFLUENT_API_KEY=test",
    "CONFLUENT_API_SECRET=test",
    "SPRING_DATASOURCE_URL=jdbc:h2:mem:testdb",
    "SPRING_DATASOURCE_USERNAME=sa",
    "SPRING_DATASOURCE_PASSWORD=",
    "OPENAI_API_KEY=test",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "spring.kafka.bootstrap-servers=localhost:9092"
})
class AlertPipelineApplicationTests {

    @Test
    void contextLoads() {
    }
}
