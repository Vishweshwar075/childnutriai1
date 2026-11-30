package com.childnutri.childnutri2.service;

import com.childnutri.childnutri2.dto.DashboardStatsDTO;
import com.childnutri.childnutri2.dto.ScreeningRequestDTO;
import com.childnutri.childnutri2.dto.ScreeningResultDTO;
import com.childnutri.childnutri2.entity.Child;
import com.childnutri.childnutri2.entity.NutritionAssessment;
import com.childnutri.childnutri2.repository.ChildRepository;
import com.childnutri.childnutri2.repository.NutritionAssessmentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class NutritionAssessmentService {

    private final NutritionAssessmentRepository assessmentRepository;
    private final ChildRepository childRepository;
    private final ScreeningService screeningService;

    public NutritionAssessmentService(
            NutritionAssessmentRepository assessmentRepository,
            ChildRepository childRepository,
            ScreeningService screeningService) {
        this.assessmentRepository = assessmentRepository;
        this.childRepository = childRepository;
        this.screeningService = screeningService;
    }

    // Create or save assessment
    @Transactional
    public NutritionAssessment saveAssessment(NutritionAssessment assessment) {
        if (assessment.getChild() == null || assessment.getChild().getId() == null) {
            throw new IllegalArgumentException("Child ID is required for nutrition assessment");
        }

        Integer childId = assessment.getChild().getId();
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new RuntimeException("Child not found with ID: " + childId));

        assessment.setChild(child);

        // Ensure assessment date
        if (assessment.getAssessmentDate() == null) {
            assessment.setAssessmentDate(LocalDateTime.now());
        }

        // Calculate BMI
        BigDecimal bmi = screeningService.calculateBmi(assessment.getHeight(), assessment.getWeight());
        if (bmi != null) {
            assessment.setBmi(bmi);
        }

        // Run screening engine evaluation
        ScreeningRequestDTO request = new ScreeningRequestDTO();
        request.setChildId(child.getId());
        request.setAge(child.getAge());
        request.setGender(child.getGender());
        request.setHeight(assessment.getHeight());
        request.setWeight(assessment.getWeight());
        request.setMuac(assessment.getMuac());

        ScreeningResultDTO evalResult = screeningService.evaluateScreening(request);

        // Populate screening status & reasoning
        assessment.setNutritionalStatus(evalResult.getStatus());
        assessment.setRiskLevel(evalResult.getRiskLevel());
        assessment.setAiExplanation(evalResult.getAiExplanation());
        assessment.setRecommendations(String.join("; ", evalResult.getRecommendations()));

        // Also update child's current baseline measurements
        if (assessment.getHeight() != null) child.setHeight(assessment.getHeight());
        if (assessment.getWeight() != null) child.setWeight(assessment.getWeight());
        if (assessment.getMuac() != null) child.setMuac(assessment.getMuac());
        childRepository.save(child);

        return assessmentRepository.save(assessment);
    }

    // Get all assessments ordered by date desc
    public List<NutritionAssessment> getAllAssessments() {
        return assessmentRepository.findAllByOrderByAssessmentDateDesc();
    }

    // Get assessment by ID
    public Optional<NutritionAssessment> getAssessmentById(Integer id) {
        return assessmentRepository.findById(id);
    }

    // Get assessments for a specific child
    public List<NutritionAssessment> getAssessmentsByChildId(Integer childId) {
        return assessmentRepository.findByChildIdOrderByAssessmentDateDesc(childId);
    }

    // Delete assessment
    public void deleteAssessment(Integer id) {
        assessmentRepository.deleteById(id);
    }

    // Aggregated dashboard statistics
    public DashboardStatsDTO getDashboardStats() {
        DashboardStatsDTO stats = new DashboardStatsDTO();

        long totalChildren = childRepository.count();
        List<NutritionAssessment> allAssessments = assessmentRepository.findAllByOrderByAssessmentDateDesc();
        long totalAssessments = allAssessments.size();

        stats.setTotalChildren(totalChildren);
        stats.setTotalAssessments(totalAssessments);

        long normalCount = 0;
        long atRiskCount = 0;
        long moderateRiskCount = 0;
        long severeRiskCount = 0;

        Map<String, Long> statusMap = new LinkedHashMap<>();
        statusMap.put("NORMAL", 0L);
        statusMap.put("AT_RISK", 0L);
        statusMap.put("MODERATE_RISK", 0L);
        statusMap.put("SEVERE_RISK", 0L);

        for (NutritionAssessment na : allAssessments) {
            String s = na.getNutritionalStatus() != null ? na.getNutritionalStatus().toUpperCase() : "NORMAL";
            if (s.contains("NORMAL")) {
                normalCount++;
                statusMap.put("NORMAL", statusMap.get("NORMAL") + 1);
            } else if (s.contains("SEVERE") || s.contains("MALNOURISHED")) {
                severeRiskCount++;
                statusMap.put("SEVERE_RISK", statusMap.get("SEVERE_RISK") + 1);
            } else if (s.contains("MODERATE")) {
                moderateRiskCount++;
                statusMap.put("MODERATE_RISK", statusMap.get("MODERATE_RISK") + 1);
            } else if (s.contains("RISK")) {
                atRiskCount++;
                statusMap.put("AT_RISK", statusMap.get("AT_RISK") + 1);
            } else {
                normalCount++;
                statusMap.put("NORMAL", statusMap.get("NORMAL") + 1);
            }
        }

        stats.setNormalCount(normalCount);
        stats.setAtRiskCount(atRiskCount);
        stats.setModerateRiskCount(moderateRiskCount);
        stats.setSevereRiskCount(severeRiskCount);
        stats.setStatusDistribution(statusMap);

        // Age group distribution
        Map<String, Long> ageMap = new LinkedHashMap<>();
        ageMap.put("0-2 yrs", 0L);
        ageMap.put("3-5 yrs", 0L);
        ageMap.put("6-8 yrs", 0L);
        ageMap.put("9-12 yrs", 0L);

        List<Child> children = childRepository.findAll();
        for (Child c : children) {
            int age = c.getAge() != null ? c.getAge() : 0;
            if (age <= 2) {
                ageMap.put("0-2 yrs", ageMap.get("0-2 yrs") + 1);
            } else if (age <= 5) {
                ageMap.put("3-5 yrs", ageMap.get("3-5 yrs") + 1);
            } else if (age <= 8) {
                ageMap.put("6-8 yrs", ageMap.get("6-8 yrs") + 1);
            } else {
                ageMap.put("9-12 yrs", ageMap.get("9-12 yrs") + 1);
            }
        }
        stats.setAgeDistribution(ageMap);

        // Take up to 10 recent assessments
        List<NutritionAssessment> recent = allAssessments.stream().limit(10).toList();
        stats.setRecentAssessments(recent);

        return stats;
    }
}