package com.internova;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://127.0.0.1:5500", "http://localhost:5500"})
public class ApiController {
    private final JobRepository jobs;
    private final ApplicationRepository applications;

    private final AccountRepository accounts;

    public ApiController(JobRepository jobs, ApplicationRepository applications, AccountRepository accounts) {
        this.jobs = jobs; this.applications = applications; this.accounts = accounts;
    }

    @GetMapping("/jobs")
    public List<Job> allJobs() { return jobs.findAll(); }

    @PostMapping("/applications")
    public Application apply(@RequestHeader(value = "Authorization", required = false) String token,
                             @RequestParam Long jobId, @Valid @RequestBody Application a) {
        a.email = current(token).email;
        if (applications.existsByEmailIgnoreCaseAndJobId(a.email, jobId))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        a.id = null;
        a.job = jobs.findById(jobId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        a.status = "Submitted";
        a.appliedOn = LocalDate.now();
        return applications.save(a);
    }

    @GetMapping("/applications")
    public List<Application> mine(@RequestHeader(value = "Authorization", required = false) String token) {
        return applications.findByEmailIgnoreCase(current(token).email);
    }

    private Account current(String token) {
        if (token == null || token.isBlank()) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return accounts.findByToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }
}
