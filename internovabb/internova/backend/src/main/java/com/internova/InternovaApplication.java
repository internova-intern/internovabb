package com.internova;
import java.util.List;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class InternovaApplication {
    public static void main(String[] args) { SpringApplication.run(InternovaApplication.class, args); }

    @Bean
    CommandLineRunner seed(JobRepository jobs) {
        return args -> {
            if (jobs.count() > 0) return;
            jobs.saveAll(List.of(
                new Job("Frontend Developer Intern", "PixelWave Technologies", "Software", "Internship", "Remote", "Build responsive web interfaces with HTML, CSS and JavaScript."),
                new Job("Graduate Software Engineer", "Northstar Digital", "Software", "Full-time", "Hybrid", "Entry-level role building and maintaining applications."),
                new Job("Java Backend Intern", "CodeHarbor Labs", "Software", "Internship", "On-site", "Assist with API and database tasks. Java and basic SQL needed."),
                new Job("UI/UX Design Intern", "DesignPath", "Design", "Internship", "Remote", "Help with user research, wireframes and interface design."),
                new Job("Junior Data Analyst", "Insight Works", "Data", "Full-time", "Hybrid", "Clean data and build reports using SQL and spreadsheets."),
                new Job("Cloud Support Trainee", "Cloud Skills Hub", "Cloud", "Full-time", "On-site", "Learn deployment and support of basic cloud services.")));
        };
    }
}
