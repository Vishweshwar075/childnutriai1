package com.childnutri.childnutri2.service;

import com.childnutri.childnutri2.dto.ScreeningRequestDTO;
import com.childnutri.childnutri2.dto.ScreeningResultDTO;
import com.childnutri.childnutri2.entity.Child;
import com.childnutri.childnutri2.repository.ChildRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class ScreeningService {

    private final ChildRepository childRepository;

    public ScreeningService(ChildRepository childRepository) {
        this.childRepository = childRepository;
    }

    /**
     * Calculates BMI from height (cm) and weight (kg).
     * Formula: BMI = weight / (heightInMeters ^ 2)
     */
    public BigDecimal calculateBmi(BigDecimal heightCm, BigDecimal weightKg) {
        if (heightCm == null || weightKg == null || heightCm.compareTo(BigDecimal.ZERO) <= 0) {
            return null;
        }
        BigDecimal heightInMeters = heightCm.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP);
        BigDecimal heightSquared = heightInMeters.multiply(heightInMeters);
        return weightKg.divide(heightSquared, 2, RoundingMode.HALF_UP);
    }

    /**
     * Performs explainable AI-assisted screening for child nutritional condition.
     */
    public ScreeningResultDTO evaluateScreening(ScreeningRequestDTO request) {
        ScreeningResultDTO result = new ScreeningResultDTO();

        // 1. Resolve child information if childId is provided
        Integer age = request.getAge();
        String gender = request.getGender();
        String childName = "Candidate Child";

        if (request.getChildId() != null) {
            Child child = childRepository.findById(request.getChildId()).orElse(null);
            if (child != null) {
                result.setChildId(child.getId());
                childName = child.getName();
                if (age == null) age = child.getAge();
                if (gender == null) gender = child.getGender();
                if (request.getHeight() == null) request.setHeight(child.getHeight());
                if (request.getWeight() == null) request.setWeight(child.getWeight());
                if (request.getMuac() == null) request.setMuac(child.getMuac());
            } else {
                result.setChildId(request.getChildId());
            }
        }

        if (age == null) age = 4; // fallback safe default
        if (gender == null) gender = "Unspecified";

        result.setChildName(childName);
        result.setAge(age);
        result.setGender(gender);
        result.setHeight(request.getHeight());
        result.setWeight(request.getWeight());
        result.setMuac(request.getMuac());
        result.setAssessmentDate(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm")));

        // 2. Calculate BMI
        BigDecimal bmi = calculateBmi(request.getHeight(), request.getWeight());
        result.setBmi(bmi);

        // 3. Multi-indicator Clinical Screening Engine
        List<String> indicators = new ArrayList<>();
        List<String> recommendations = new ArrayList<>();

        int severityScore = 0; // 0 = NORMAL, 1 = AT_RISK, 2 = MODERATE, 3 = SEVERE

        // Indicator A: MUAC Evaluation (WHO Pediatric Benchmark)
        BigDecimal muac = request.getMuac();
        if (muac != null) {
            if (age < 5) {
                if (muac.compareTo(new BigDecimal("11.5")) < 0) {
                    indicators.add("MUAC is " + muac + " cm (< 11.5 cm indicates Severe Acute Malnutrition / SAM threshold)");
                    severityScore = Math.max(severityScore, 3);
                } else if (muac.compareTo(new BigDecimal("12.5")) < 0) {
                    indicators.add("MUAC is " + muac + " cm (11.5–12.4 cm indicates Moderate Acute Malnutrition / MAM)");
                    severityScore = Math.max(severityScore, 2);
                } else if (muac.compareTo(new BigDecimal("13.5")) < 0) {
                    indicators.add("MUAC is " + muac + " cm (12.5–13.4 cm indicates borderline nutritional risk)");
                    severityScore = Math.max(severityScore, 1);
                } else {
                    indicators.add("MUAC is " + muac + " cm (>= 13.5 cm adequate muscular arm development)");
                }
            } else {
                if (muac.compareTo(new BigDecimal("13.0")) < 0) {
                    indicators.add("MUAC is " + muac + " cm (< 13.0 cm indicates severe wasting for age " + age + ")");
                    severityScore = Math.max(severityScore, 3);
                } else if (muac.compareTo(new BigDecimal("14.5")) < 0) {
                    indicators.add("MUAC is " + muac + " cm (13.0–14.4 cm indicates moderate wasting for age " + age + ")");
                    severityScore = Math.max(severityScore, 2);
                } else if (muac.compareTo(new BigDecimal("16.0")) < 0) {
                    indicators.add("MUAC is " + muac + " cm (14.5–15.9 cm indicates mild borderline risk)");
                    severityScore = Math.max(severityScore, 1);
                } else {
                    indicators.add("MUAC is " + muac + " cm (>= 16.0 cm in healthy expected range)");
                }
            }
        } else {
            indicators.add("MUAC measurement not recorded");
        }

        // Indicator B: Pediatric BMI Evaluation
        if (bmi != null) {
            if (age < 5) {
                if (bmi.compareTo(new BigDecimal("13.0")) < 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (< 13.0 is severely below pediatric 3rd percentile)");
                    severityScore = Math.max(severityScore, 3);
                } else if (bmi.compareTo(new BigDecimal("14.2")) < 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (13.0–14.1 indicates moderate underweight status)");
                    severityScore = Math.max(severityScore, 2);
                } else if (bmi.compareTo(new BigDecimal("15.2")) < 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (14.2–15.1 indicates mild underweight / at-risk)");
                    severityScore = Math.max(severityScore, 1);
                } else if (bmi.compareTo(new BigDecimal("18.5")) <= 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (15.2–18.5 is healthy normal range for early childhood)");
                } else {
                    indicators.add("BMI is " + bmi + " kg/m² (> 18.5 indicates overnutrition / elevated BMI)");
                    severityScore = Math.max(severityScore, 1);
                }
            } else {
                if (bmi.compareTo(new BigDecimal("13.5")) < 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (< 13.5 indicates severe underweight for age " + age + ")");
                    severityScore = Math.max(severityScore, 3);
                } else if (bmi.compareTo(new BigDecimal("14.8")) < 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (13.5–14.7 indicates moderate underweight for age " + age + ")");
                    severityScore = Math.max(severityScore, 2);
                } else if (bmi.compareTo(new BigDecimal("16.0")) < 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (14.8–15.9 indicates mild risk / undernutrition)");
                    severityScore = Math.max(severityScore, 1);
                } else if (bmi.compareTo(new BigDecimal("21.0")) <= 0) {
                    indicators.add("BMI is " + bmi + " kg/m² (16.0–21.0 is healthy for age " + age + ")");
                } else {
                    indicators.add("BMI is " + bmi + " kg/m² (> 21.0 is elevated BMI)");
                    severityScore = Math.max(severityScore, 1);
                }
            }
        }

        // Indicator C: Weight/Height sanity & anthropometric profile
        if (request.getHeight() != null && request.getWeight() != null) {
            indicators.add("Height: " + request.getHeight() + " cm | Weight: " + request.getWeight() + " kg");
        }

        // 4. Map Final Screening Status & Explanations
        String status;
        String riskLevel;
        String aiExplanation;
        String clinicalAction;

        switch (severityScore) {
            case 3:
                status = "SEVERE_RISK";
                riskLevel = "Severe Risk";
                aiExplanation = "The AI-assisted screening engine identified critical anthropometric deviations in MUAC (" + (muac != null ? muac + " cm" : "N/A") + ") and BMI (" + (bmi != null ? bmi : "N/A") + "). These values fall within severe acute wasting thresholds defined by WHO pediatric growth criteria. Immediate clinical review is necessary.";
                recommendations.add("Urgent referral to nearest Primary Health Centre (PHC) or Nutritional Rehabilitation Centre (NRC).");
                recommendations.add("Initiate therapeutic feeding under medical supervision with Ready-to-Use Therapeutic Food (RUTF).");
                recommendations.add("Closely evaluate for clinical signs of bilateral pitting edema, lethargy, or acute infection.");
                recommendations.add("Ensure safe hydration and maintain warm ambient environment to avoid hypothermia.");
                recommendations.add("Disclaimer: Academic prototype screening tool. Not a substitute for physician diagnosis.");
                clinicalAction = "Immediate referral to Pediatric Specialist / Medical Centre";
                break;

            case 2:
                status = "MODERATE_RISK";
                riskLevel = "Moderate Risk";
                aiExplanation = "The screening engine detected moderate nutritional deficit based on MUAC (" + (muac != null ? muac + " cm" : "N/A") + ") and calculated BMI (" + (bmi != null ? bmi : "N/A") + "). Measurements reflect moderate wasting requiring structured nutritional intervention and close follow-up.";
                recommendations.add("Encourage nutrient-dense, calorie-fortified family foods (dal, ghee, eggs, milk, nuts paste).");
                recommendations.add("Provide small, frequent meals (5–6 feedings daily) enriched with essential micronutrients.");
                recommendations.add("Schedule a formal clinical consultation with an Auxiliary Nurse Midwife (ANM) or medical officer.");
                recommendations.add("Review drinking water hygiene, deworming schedule, and vitamin A supplementation.");
                clinicalAction = "Clinical consultation and growth monitoring within 48 hours";
                break;

            case 1:
                status = "AT_RISK";
                riskLevel = "At Risk / Mild";
                aiExplanation = "The screening engine noted borderline indicators in anthropometric ratios. While not acutely critical, the trajectory suggests vulnerability to undernutrition if dietary diversity and caloric intake are not actively reinforced.";
                recommendations.add("Diversify everyday diet with protein-rich lentils, seasonal fruits, and leafy green vegetables.");
                recommendations.add("Monitor child's weight and height every 15 days to verify positive growth curve trajectory.");
                recommendations.add("Encourage regular breastfeeding (if infant/toddler) alongside nutritious complementary foods.");
                recommendations.add("Attend routine Anganwadi / Primary Health growth monitoring sessions.");
                clinicalAction = "Schedule follow-up growth assessment in 15 days";
                break;

            default:
                status = "NORMAL";
                riskLevel = "Low / Normal";
                aiExplanation = "Anthropometric measurements (MUAC " + (muac != null ? muac + " cm" : "N/A") + ", BMI " + (bmi != null ? bmi : "N/A") + ") align with healthy pediatric growth reference ranges for age " + age + ". No acute nutritional wasting detected.";
                recommendations.add("Maintain balanced, colorful daily meals covering all basic food groups.");
                recommendations.add("Continue regular physical activity, active outdoor play, and adequate nighttime sleep.");
                recommendations.add("Adhere to standard national immunization schedule and periodic deworming.");
                recommendations.add("Continue routine bi-monthly growth monitoring checkups.");
                clinicalAction = "Routine preventive health checkup in 3 months";
                break;
        }

        result.setStatus(status);
        result.setRiskLevel(riskLevel);
        result.setKeyIndicators(indicators);
        result.setAiExplanation(aiExplanation);
        result.setRecommendations(recommendations);
        result.setClinicalAction(clinicalAction);

        return result;
    }
}
