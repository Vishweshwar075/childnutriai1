package com.childnutri.childnutri2.dto;

import java.math.BigDecimal;

public class ScreeningRequestDTO {

    private Integer childId;
    private Integer age;
    private String gender;
    private BigDecimal height;
    private BigDecimal weight;
    private BigDecimal muac;

    public ScreeningRequestDTO() {}

    public ScreeningRequestDTO(Integer childId, Integer age, String gender, BigDecimal height, BigDecimal weight, BigDecimal muac) {
        this.childId = childId;
        this.age = age;
        this.gender = gender;
        this.height = height;
        this.weight = weight;
        this.muac = muac;
    }

    public Integer getChildId() {
        return childId;
    }

    public void setChildId(Integer childId) {
        this.childId = childId;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public BigDecimal getHeight() {
        return height;
    }

    public void setHeight(BigDecimal height) {
        this.height = height;
    }

    public BigDecimal getWeight() {
        return weight;
    }

    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }

    public BigDecimal getMuac() {
        return muac;
    }

    public void setMuac(BigDecimal muac) {
        this.muac = muac;
    }
}
