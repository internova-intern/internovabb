package com.internova;
import jakarta.persistence.*;

@Entity
public class Account {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    public String name, passwordHash, token;
    @Column(unique = true) public String email;
}
