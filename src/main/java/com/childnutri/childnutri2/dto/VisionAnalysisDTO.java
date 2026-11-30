package com.childnutri.childnutri2.dto;

import java.util.ArrayList;
import java.util.List;

public class VisionAnalysisDTO {

    private String imageUrl;
    private boolean subjectDetected;
    private double detectionConfidence;
    private String pipelineArchitecture;
    private String status;
    private List<String> features = new ArrayList<>();
    private String technicalNotes;
    private String disclaimer;

    public VisionAnalysisDTO() {}

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public boolean isSubjectDetected() {
        return subjectDetected;
    }

    public void setSubjectDetected(boolean subjectDetected) {
        this.subjectDetected = subjectDetected;
    }

    public double getDetectionConfidence() {
        return detectionConfidence;
    }

    public void setDetectionConfidence(double detectionConfidence) {
        this.detectionConfidence = detectionConfidence;
    }

    public String getPipelineArchitecture() {
        return pipelineArchitecture;
    }

    public void setPipelineArchitecture(String pipelineArchitecture) {
        this.pipelineArchitecture = pipelineArchitecture;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public List<String> getFeatures() {
        return features;
    }

    public void setFeatures(List<String> features) {
        this.features = features;
    }

    public String getTechnicalNotes() {
        return technicalNotes;
    }

    public void setTechnicalNotes(String technicalNotes) {
        this.technicalNotes = technicalNotes;
    }

    public String getDisclaimer() {
        return disclaimer;
    }

    public void setDisclaimer(String disclaimer) {
        this.disclaimer = disclaimer;
    }
}
