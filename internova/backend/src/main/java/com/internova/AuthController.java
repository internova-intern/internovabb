package com.internova;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://127.0.0.1:5500", "http://localhost:5500"})
public class AuthController {
    public record Login(@NotBlank @Email String email, @NotBlank @Size(min = 8, max = 64) String password, String name) {}
    public record Session(String name, String email, String token) {}

    private final AccountRepository accounts;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthController(AccountRepository accounts) { this.accounts = accounts; }

    @PostMapping("/register")
    public Session register(@Valid @RequestBody Login in) {
        String email = in.email().toLowerCase();
        if (accounts.findByEmail(email).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT);
        if (in.name() == null || in.name().isBlank()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        Account a = new Account();
        a.name = in.name(); a.email = email;
        a.passwordHash = encoder.encode(in.password());
        return start(a);
    }

    @PostMapping("/login")
    public Session login(@Valid @RequestBody Login in) {
        Account a = accounts.findByEmail(in.email().toLowerCase())
                .filter(x -> encoder.matches(in.password(), x.passwordHash))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return start(a);
    }

    private Session start(Account a) {
        a.token = UUID.randomUUID().toString();
        accounts.save(a);
        return new Session(a.name, a.email, a.token);
    }
}
