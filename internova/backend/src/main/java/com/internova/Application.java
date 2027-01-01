package com.internova;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
public class Application {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @ManyToOne public Job job;
    @NotBlank public String name, phone, resumeLink;
    public String email;
    @Size(max = 1000) @Column(length = 1000) public String coverNote;
    public String status;
    public LocalDate appliedOn;
}
