package com.velaro.velaro_backend.dto;

import java.sql.Timestamp;

public class accountDto {
    private int AccountID;
    private String full_name;
    private String email;
    private String password_hash;
    private String phone;
    private String gender;
    private Timestamp date_of_birth;
    private String avatar_url;
    private String status;
    private Timestamp created_at;
    private Timestamp updated_at;
    private String address;
    private String role;
    
    public accountDto() {
    }
    public accountDto(int AccountID, String full_name, String email, String password_hash, String phone, String gender, Timestamp date_of_birth, String avatar_url, String status, Timestamp created_at, Timestamp updated_at, String address, String role) {
        this.AccountID = AccountID;
        this.full_name = full_name;
        this.email = email;
        this.password_hash = password_hash;
        this.phone = phone;
        this.gender = gender;
        this.date_of_birth = date_of_birth;
        this.avatar_url = avatar_url;
        this.status = status;
        this.created_at = created_at;
        this.updated_at = updated_at;
        this.address = address;
        this.role = role;
    }
    public int getAccountID() {
        return AccountID;
    }
    public void setAccountID(int accountID) {
        AccountID = accountID;
    }
    public String getFull_name() {
        return full_name;
    }
    public void setFull_name(String full_name) {
        this.full_name = full_name;
    }
    public String getEmail() {
        return email;
    }
    public void setEmail(String email) {
        this.email = email;
    }
    public String getPassword_hash() {
        return password_hash;
    }
    public void setPassword_hash(String password_hash) {
        this.password_hash = password_hash;
    }
    public String getPhone() {
        return phone;
    }
    public void setPhone(String phone) {
        this.phone = phone;
    }
    public String getGender() {
        return gender;
    }
    public void setGender(String gender) {
        this.gender = gender;
    }
    public Timestamp getDate_of_birth() {
        return date_of_birth;
    }
    public void setDate_of_birth(Timestamp date_of_birth) {
        this.date_of_birth = date_of_birth;
    }
    public String getAvatar_url() {
        return avatar_url;
    }
    public void setAvatar_url(String avatar_url) {
        this.avatar_url = avatar_url;
    }
    public String getStatus() {
        return status;
    }
    public void setStatus(String status) {
        this.status = status;
    }
    public Timestamp getCreated_at() {
        return created_at;
    }
    public void setCreated_at(Timestamp created_at) {
        this.created_at = created_at;
    }
    public Timestamp getUpdated_at() {
        return updated_at;
    }
    public void setUpdated_at(Timestamp updated_at) {
        this.updated_at = updated_at;
    }
    public String getAddress() {
        return address;
    }
    public void setAddress(String address) {
        this.address = address;
    }
    public String getRole() {
        return role;
    }
    public void setRole(String role) {
        this.role = role;
    }
    
}           