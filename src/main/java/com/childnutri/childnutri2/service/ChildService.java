package com.childnutri.childnutri2.service;

import com.childnutri.childnutri2.entity.Child;
import com.childnutri.childnutri2.repository.ChildRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ChildService {

    private final ChildRepository childRepository;

    public ChildService(ChildRepository childRepository) {
        this.childRepository = childRepository;
    }

    // Create or save child
    public Child saveChild(Child child) {
        return childRepository.save(child);
    }

    // Get all children (ordered by newest first)
    public List<Child> getAllChildren() {
        return childRepository.findAllByOrderByIdDesc();
    }

    // Get child by ID
    public Optional<Child> getChildById(Integer id) {
        return childRepository.findById(id);
    }

    // Update child details
    public Optional<Child> updateChild(Integer id, Child updatedData) {
        return childRepository.findById(id).map(existing -> {
            if (updatedData.getName() != null) existing.setName(updatedData.getName());
            if (updatedData.getAge() != null) existing.setAge(updatedData.getAge());
            if (updatedData.getGender() != null) existing.setGender(updatedData.getGender());
            if (updatedData.getHeight() != null) existing.setHeight(updatedData.getHeight());
            if (updatedData.getWeight() != null) existing.setWeight(updatedData.getWeight());
            if (updatedData.getMuac() != null) existing.setMuac(updatedData.getMuac());
            if (updatedData.getGuardianName() != null) existing.setGuardianName(updatedData.getGuardianName());
            if (updatedData.getContactNumber() != null) existing.setContactNumber(updatedData.getContactNumber());
            if (updatedData.getImageUrl() != null) existing.setImageUrl(updatedData.getImageUrl());
            return childRepository.save(existing);
        });
    }

    // Search children by name
    public List<Child> searchChildren(String name) {
        if (name == null || name.trim().isEmpty()) {
            return childRepository.findAllByOrderByIdDesc();
        }
        return childRepository.findByNameContainingIgnoreCase(name.trim());
    }

    // Delete child
    public void deleteChild(Integer id) {
        childRepository.deleteById(id);
    }
}