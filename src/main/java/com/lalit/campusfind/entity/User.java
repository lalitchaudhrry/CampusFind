//
// Source code recreated from a .class file by IntelliJ IDEA
// (powered by Fernflower decompiler)
//

package com.lalit.campusfind.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.Generated;

@Entity
@Table(
        name = "users"
)
public class User {
    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;
    private String fullName;
    @Column(
            unique = true,
            nullable = false
    )
    private String email;
    private String password;
    private String phone;
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }

    @Generated
    public static UserBuilder builder() {
        return new UserBuilder();
    }

    @Generated
    public Long getId() {
        return this.id;
    }

    @Generated
    public String getFullName() {
        return this.fullName;
    }

    @Generated
    public String getEmail() {
        return this.email;
    }

    @Generated
    public String getPassword() {
        return this.password;
    }

    @Generated
    public String getPhone() {
        return this.phone;
    }

    @Generated
    public LocalDateTime getCreatedAt() {
        return this.createdAt;
    }

    @Generated
    public void setId(final Long id) {
        this.id = id;
    }

    @Generated
    public void setFullName(final String fullName) {
        this.fullName = fullName;
    }

    @Generated
    public void setEmail(final String email) {
        this.email = email;
    }

    @Generated
    public void setPassword(final String password) {
        this.password = password;
    }

    @Generated
    public void setPhone(final String phone) {
        this.phone = phone;
    }

    @Generated
    public void setCreatedAt(final LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    @Generated
    public User() {
    }

    @Generated
    public User(final Long id, final String fullName, final String email, final String password, final String phone, final LocalDateTime createdAt) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.password = password;
        this.phone = phone;
        this.createdAt = createdAt;
    }

    @Generated
    public static class UserBuilder {
        @Generated
        private Long id;
        @Generated
        private String fullName;
        @Generated
        private String email;
        @Generated
        private String password;
        @Generated
        private String phone;
        @Generated
        private LocalDateTime createdAt;

        @Generated
        UserBuilder() {
        }

        @Generated
        public UserBuilder id(final Long id) {
            this.id = id;
            return this;
        }

        @Generated
        public UserBuilder fullName(final String fullName) {
            this.fullName = fullName;
            return this;
        }

        @Generated
        public UserBuilder email(final String email) {
            this.email = email;
            return this;
        }

        @Generated
        public UserBuilder password(final String password) {
            this.password = password;
            return this;
        }

        @Generated
        public UserBuilder phone(final String phone) {
            this.phone = phone;
            return this;
        }

        @Generated
        public UserBuilder createdAt(final LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        @Generated
        public User build() {
            return new User(this.id, this.fullName, this.email, this.password, this.phone, this.createdAt);
        }

        @Generated
        public String toString() {
            Long var10000 = this.id;
            return "User.UserBuilder(id=" + var10000 + ", fullName=" + this.fullName + ", email=" + this.email + ", password=" + this.password + ", phone=" + this.phone + ", createdAt=" + String.valueOf(this.createdAt) + ")";
        }
    }
}