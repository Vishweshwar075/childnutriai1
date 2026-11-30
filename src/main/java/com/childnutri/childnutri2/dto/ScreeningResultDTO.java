package com.childnutri.childnutri2.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class ScreeningResultDTO {

    private Integer childId;
    private String childName;
    private Integer age;
    private String gender;
    private BigDecimal height;
    private BigDecimal weight;
    private BigDecimal muac;
    private BigDecimal bmi;
    private String status;
    private String riskLevel;
    private List<String> keyIndicators = new ArrayList<>();
    private String aiExplanation;
    private List<String> recommendations = new ArrayList<>();
    private String clinicalAction;
    private String assessmentDate;

    public ScreeningResultDTO() {}

    public Integer getChildId() {
        return childId;
    }

    public void setChildId(Integer childId) {
        this.childId = childId;
    }

    public String getChildName() {
        return childName;
    }

    public void setChildName(String childName) {
        this.childName = childName;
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

    public BigDecimal getBmi() {
        return bmi;
    }

    public void setBmi(BigDecimal bmi) {
        this.bmi = bmi;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public List<String> getKeyIndicators() {
        return keyIndicators;
    }

    public void setKeyIndicators(List<String> keyIndicators) {
        this.keyIndicators = keyIndicators;
    }

    public String getAiExplanation() {
        return aiExplanation;
    }

    public void setAiExplanation(String aiExplanation) {
        this.aiExplanation = aiExplanation;
    }

    public List<String> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<String> recommendations) {
        this.recommendations = recommendations;
    }

    public String getClinicalAction() {
        return clinicalAction;
    }

    public void setClinicalAction(String clinicalAction) {
        this.clinicalAction = clinicalAction;
    }

    public String getAssessmentDate() {
        return assessmentDate;
    }

    public void setAssessmentDate(String assessmentDate) {
        this.assessmentDate = assessmentDate;
    }
}
