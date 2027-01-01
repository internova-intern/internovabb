package com.internova;
import jakarta.persistence.*;

@Entity
public class Job {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String title, company, category, type, location;
    @Column(length = 2000) public String description;

    public Job() {}
    public Job(String title, String company, String category, String type, String location, String description) {
        this.title = title; this.company = company; this.category = category;
        this.type = type; this.location = location; this.description = description;
    }
}
