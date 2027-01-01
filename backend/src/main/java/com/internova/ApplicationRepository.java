package com.internova;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndJobId(String email, Long jobId);
}
