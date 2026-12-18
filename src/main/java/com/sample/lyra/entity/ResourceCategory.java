package com.sample.lyra.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "resource_categories")
public class ResourceCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "category_name", nullable = false,
            unique = true, length = 100)
    private String categoryName;

    @Column(nullable = false, length = 30)
    private String unit;

    @Column(name = "is_perishable", nullable = false)
    private boolean perishable = false;

    public ResourceCategory() {
    }

    public ResourceCategory(String categoryName,
                            String unit,
                            boolean perishable) {
        this.categoryName = categoryName;
        this.unit = unit;
        this.perishable = perishable;
    }

    // Getters and Setters

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public boolean isPerishable() {
        return perishable;
    }

    public void setPerishable(boolean perishable) {
        this.perishable = perishable;
    }
}