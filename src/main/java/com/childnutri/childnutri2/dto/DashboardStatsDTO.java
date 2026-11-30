package com.childnutri.childnutri2.dto;

import com.childnutri.childnutri2.entity.NutritionAssessment;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class DashboardStatsDTO {

    private long totalChildren;
    private long totalAssessments;
    private long normalCount;
    private long atRiskCount;
    private long moderateRiskCount;
    private long severeRiskCount;
    private Map<String, Long> statusDistribution = new HashMap<>();
    private Map<String, Long> ageDistribution = new HashMap<>();
    private List<NutritionAssessment> recentAssessments = new ArrayList<>();

    public DashboardStatsDTO() {}

    public long getTotalChildren() {
        return totalChildren;
    }

    public void setTotalChildren(long totalChildren) {
        this.totalChildren = totalChildren;
    }

    public long getTotalAssessments() {
        return totalAssessments;
    }

    public void setTotalAssessments(long totalAssessments) {
        this.totalAssessments = totalAssessments;
    }

    public long getNormalCount() {
        return normalCount;
    }

    public void setNormalCount(long normalCount) {
        this.normalCount = normalCount;
    }

    public long getAtRiskCount() {
        return atRiskCount;
    }

    public void setAtRiskCount(long atRiskCount) {
        this.atRiskCount = atRiskCount;
    }

    public long getModerateRiskCount() {
        return moderateRiskCount;
    }

    public void setModerateRiskCount(long moderateRiskCount) {
        this.moderateRiskCount = moderateRiskCount;
    }

    public long getSevereRiskCount() {
        return severeRiskCount;
    }

    public void setSevereRiskCount(long severeRiskCount) {
        this.severeRiskCount = severeRiskCount;
    }

    public Map<String, Long> getStatusDistribution() {
        return statusDistribution;
    }

    public void setStatusDistribution(Map<String, Long> statusDistribution) {
        this.statusDistribution = statusDistribution;
    }

    public Map<String, Long> getAgeDistribution() {
        return ageDistribution;
    }

    public void setAgeDistribution(Map<String, Long> ageDistribution) {
        this.ageDistribution = ageDistribution;
    }

    public List<NutritionAssessment> getRecentAssessments() {
        return recentAssessments;
    }

    public void setRecentAssessments(List<NutritionAssessment> recentAssessments) {
        this.recentAssessments = recentAssessments;
    }
}
